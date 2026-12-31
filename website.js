import { functions } from './firebase-init.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js';
const $=id=>document.getElementById(id);
const schoolId=new URLSearchParams(location.search).get('school')||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function block(title,body){const a=document.createElement('article');a.className='p-3 border rounded-xl';const h=document.createElement('h3');h.className='font-semibold';h.textContent=title||'Information';const p=document.createElement('p');p.className='text-sm text-slate-600 whitespace-pre-wrap mt-1';p.textContent=body||'';a.append(h,p);return a;}
async function load(){
  if(!/^[A-Za-z0-9_-]{3,40}$/.test(schoolId)){ $('siteStatus').textContent='Add a valid school ID to the URL: ?school=YOUR_SCHOOL_ID';return; }
  try{
    const {data}=await httpsCallable(functions,'getPublicSchoolSite')({schoolId}); const s=data.school||{};
    $('schoolName').textContent=s.name||'School';$('schoolAddress').textContent=s.address||'';
    $('applyFullAdmission').href=`./admission.html?school=${encodeURIComponent(schoolId)}`;
    if(s.contactPhone){$('callSchool').href=`tel:${s.contactPhone}`;$('callSchool').textContent=s.contactPhone;}
    if(s.email){$('emailSchool').href=`mailto:${s.email}`;$('emailSchool').textContent=s.email;}
    $('notices').replaceChildren(...(data.notices||[]).map(n=>block(n.title,`${n.body||''}\n${n.publishDate||''}`)));
    $('rules').replaceChildren(...(data.rules||[]).map(r=>block(r.title,`${r.category||''} · ${r.appliesTo||'All'}\n${r.description||''}\nEffective: ${r.effectiveFrom||'—'}`)));
    $('pages').replaceChildren(...(data.pages||[]).map(p=>block(p.title,p.body)));
    $('gallery').replaceChildren(...(data.gallery||[]).map(g=>{const d=document.createElement('div');d.className='border rounded-xl overflow-hidden';const img=document.createElement('img');img.src=g.imageUrl||'';img.alt=g.title||'School photo';img.loading='lazy';img.className='w-full aspect-square object-cover';const cap=document.createElement('p');cap.className='text-xs p-2';cap.textContent=g.title||'';d.append(img,cap);return d;}));
    $('jobs').replaceChildren(...(data.jobs||[]).map(j=>block(j.title,`${j.description||''}\nLast date: ${j.lastDate||'Not specified'}\nContact: ${j.contactEmail||''}`)));
    $('siteStatus').textContent=`Official website data for ${s.name||schoolId}.`;
  }catch(e){$('siteStatus').textContent=e.message||'Website could not be loaded.';}
}
$('enquiryForm').addEventListener('submit',async e=>{e.preventDefault();$('enquiryStatus').textContent='Submitting…';try{const r=await httpsCallable(functions,'submitPublicAdmissionInquiry')({schoolId,studentName:$('studentName').value.trim(),parentName:$('parentName').value.trim(),phone:$('phone').value.trim(),classRequested:$('classRequested').value.trim(),smsConsent:$('smsConsent').checked,whatsappConsent:$('whatsappConsent').checked});$('enquiryStatus').textContent=`Enquiry submitted. Reference: ${r.data.reference}`;$('enquiryForm').reset();}catch(err){$('enquiryStatus').textContent=err.message||'Could not submit enquiry.';}});
load();
