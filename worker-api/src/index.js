const ALLOWED_ORIGIN = /^https:\/\/(?:[a-z0-9-]+\.)?cosmitto-healthcare-preview\.pages\.dev$/i;
const RECIPIENT = "info@cosmittohealthcare.com";
const SENDER = "website@notify.cosmittohealthcare.com";
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_FILES = new Set(["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"]);

function cors(origin) {
  const allowed = origin && ALLOWED_ORIGIN.test(origin);
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "https://cosmitto-healthcare-preview.pages.dev",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(origin) } });
}
function clean(value, max=2000) { return String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0,max); }
function bytesToHex(bytes) { return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return bytesToHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
async function verify(value, signature, secret) {
  const expected = await sign(value, secret);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i=0;i<expected.length;i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}
async function verifyTurnstile(token, secret, ip) {
  if (!token || !secret) return false;
  const body = new URLSearchParams({secret, response:token});
  if (ip) body.set("remoteip",ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body});
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true;
}

function safeFileName(name) {
  const ext = (name.split(".").pop() || "pdf").toLowerCase();
  return ["pdf","doc","docx"].includes(ext) ? ext : null;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, {status:204,headers:cors(origin)});
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ok:true,service:"cosmitto-preview-api"},200,origin);
    }

    if (request.method === "GET" && url.pathname.startsWith("/cv/")) {
      const key = decodeURIComponent(url.pathname.slice(4));
      const expires = url.searchParams.get("expires") || "";
      const token = url.searchParams.get("token") || "";
      if (!key || !/^\d+$/.test(expires) || Number(expires) < Date.now() || Number(expires) > Date.now()+8*24*60*60*1000 || !env.CV_LINK_SECRET || !await verify(key+"."+expires,token,env.CV_LINK_SECRET)) {
        return new Response("This CV link is invalid or has expired.",{status:403});
      }
      if (!env.CANDIDATE_FILES) return new Response("CV storage is not configured.",{status:503});
      const object = await env.CANDIDATE_FILES.get(key);
      if (!object) return new Response("CV not found.",{status:404});
      const filename = object.customMetadata?.originalName || "candidate-resume";
      return new Response(object.body,{headers:{
        "Content-Type":object.httpMetadata?.contentType || "application/octet-stream",
        "Content-Disposition": 'attachment; filename="' + filename.replaceAll('"', '_').replaceAll("\\", "_").replaceAll("\r", "_").replaceAll("\n", "_") + '"',
        "Cache-Control":"private, no-store"
      }});
    }

    if (request.method !== "POST" || url.pathname !== "/submit") return json({error:"Not found"},404,origin);
    if (!ALLOWED_ORIGIN.test(origin)) return json({error:"Origin not allowed"},403,origin);
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > MAX_FILE_BYTES + 100000) return json({error:"Submission is too large. Maximum resume size is 10 MB."},413,origin);

    try {
      const form = await request.formData();
      if (clean(form.get("website"),200)) return json({ok:true},200,origin);
      const turnstileToken = clean(form.get("cf-turnstile-response"),2048);
      if (!await verifyTurnstile(turnstileToken,env.TURNSTILE_SECRET,request.headers.get("CF-Connecting-IP"))) return json({error:"Please complete the security check and try again."},400,origin);
      const kind = clean(form.get("kind"),30);
      const labels = kind === "candidate" ? {
        first_name:"First name",last_name:"Last name",email:"Email",phone:"Phone",profession:"Profession",specialty:"Specialty",
        years_of_experience:"Years of experience",preferred_staffing_model:"Preferred staffing model",preferred_work_location:"Preferred work location",additional_information:"Additional information"
      } : kind === "employer" ? {
        name:"Name",job_title:"Job title",organization:"Organization",work_email:"Work email",phone:"Phone",
        clinical_staffing_need:"Clinical staffing need",clinical_specialty:"Clinical specialty",number_of_professionals_needed:"Number of professionals needed",
        staffing_model:"Staffing model",required_start_date:"Required start date",additional_information:"Additional information"
      } : kind === "contact" ? {
        name:"Name",organization:"Organization",job_title:"Job title",email:"Email",phone:"Phone",how_can_we_help:"How can we help",message:"Message"
      } : null;
      if (!labels) return json({error:"Invalid submission type."},400,origin);

      const required = kind === "candidate" ? ["first_name","last_name","email","phone","profession"] : kind === "employer" ? ["name","organization","work_email","phone","clinical_staffing_need"] : ["name","organization","email","message"];
      for (const field of required) if (!clean(form.get(field),500)) return json({error:"Please complete the required fields."},400,origin);

      const lines = Object.entries(labels).map(([key,label]) => {
        const value = clean(form.get(key),2000);
        return value ? label+": "+value : null;
      }).filter(Boolean);
      let resumeLink = "";
      if (kind === "candidate") {
        const file = form.get("resume");
        if (!(file instanceof File) || !file.size) return json({error:"Please attach your resume."},400,origin);
        const ext = safeFileName(file.name);
        if (!ext || !ALLOWED_FILES.has(file.type) || file.size > MAX_FILE_BYTES) return json({error:"Upload a PDF, DOC or DOCX resume no larger than 10 MB."},400,origin);
        if (!env.CANDIDATE_FILES || !env.CV_LINK_SECRET) return json({error:"Candidate document storage is not ready yet. Please try again shortly or email your resume to info@cosmittohealthcare.com."},503,origin);
        const key = "applications/"+crypto.randomUUID()+"."+ext;
        await env.CANDIDATE_FILES.put(key,file.stream(),{
          httpMetadata:{contentType:file.type},
          customMetadata:{originalName:clean(file.name,120),documentType:"candidate-resume"}
        });
        const expires = String(Date.now()+7*24*60*60*1000);
        const token = await sign(key+"."+expires,env.CV_LINK_SECRET);
        resumeLink = `\nTemporary resume download (expires in 7 days): ${url.origin}/cv/${encodeURIComponent(key)}?expires=${expires}&token=${token}`;
      }

      const subject = kind === "candidate" ? "New Candidate Application — Cosmitto Healthcare" : kind === "employer" ? "New Staffing Request — Cosmitto Healthcare" : "New Website Inquiry — Cosmitto Healthcare";
      const text = `A new ${kind} submission was received through the Cosmitto Healthcare website.\n\n${lines.join("\n")}${resumeLink}\n\nThis notification was generated by the website preview API.`;
      await env.EMAIL.send({to:RECIPIENT,from:SENDER,subject,text});
      return json({ok:true,message:"Your submission has been sent to Cosmitto Healthcare."},200,origin);
    } catch (error) {
      return json({error:"We could not submit your information. Please email info@cosmittohealthcare.com directly."},500,origin);
    }
  }
};
