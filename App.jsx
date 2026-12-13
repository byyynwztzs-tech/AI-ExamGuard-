import React, {useState} from 'react';
import {ShieldCheck, FileUp, ScanSearch, Download, Shield, CheckCircle2, AlertTriangle, FileText, Sparkles, RefreshCw} from 'lucide-react';

const API = 'http://localhost:8000';
const options = [
  ['exam','التعرّف على أن المستند امتحان'],
  ['keyword','إضافة كلمة تعريفية غير مرتبطة بمحتوى السؤال'],
  ['notice','إضافة تنبيه نزاهة أكاديمية للأنظمة القادرة على قراءة البيانات']
];

export default function App(){
  const [file,setFile]=useState(null), [preview,setPreview]=useState('');
  const [selected,setSelected]=useState(['exam','notice']);
  const [custom,setCustom]=useState('');
  const [busy,setBusy]=useState(false), [status,setStatus]=useState('');
  const [verifyFile,setVerifyFile]=useState(null), [verifyResult,setVerifyResult]=useState(null);
  const [tab,setTab]=useState('protect');

  function choose(f){
    if(!f)return;
    setFile(f); setStatus(''); setPreview(f.type.startsWith('image/')?URL.createObjectURL(f):'');
  }
  async function protect(){
    if(!file){setStatus('يرجى اختيار ورقة الامتحان أولاً.');return;}
    setBusy(true);setStatus('');
    try{
      const fd=new FormData(); fd.append('file',file);
      fd.append('instructions',selected.join(',')); fd.append('custom_instruction',custom);
      const r=await fetch(`${API}/api/protect`,{method:'POST',body:fd});
      if(!r.ok){const e=await r.json();throw new Error(e.detail||'حدث خطأ أثناء الحماية');}
      const blob=await r.blob(); const url=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=url;a.download=`AI-ExamGuard-Protected.${blob.type.includes('pdf')?'pdf':'png'}`;
      document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
      setStatus('تم إنشاء النسخة المحمية وتنزيلها بنجاح.');
    }catch(e){setStatus(e.message+' — تأكد من تشغيل خادم FastAPI.');}
    finally{setBusy(false);}
  }
  async function verify(){
    if(!verifyFile)return;
    setBusy(true);setVerifyResult(null);
    try{
      const fd=new FormData();fd.append('file',verifyFile);
      const r=await fetch(`${API}/api/verify`,{method:'POST',body:fd});
      const d=await r.json();if(!r.ok)throw new Error(d.detail||'تعذر الفحص');
      setVerifyResult(d);
    }catch(e){setVerifyResult({error:e.message});}
    finally{setBusy(false);}
  }
  return <div className="app">
    <header className="topbar"><div className="brand"><div className="logo"><ShieldCheck/></div><div><b>AI ExamGuard</b><small>حماية نزاهة الاختبارات</small></div></div><div className="top-status"><span className="dot"/> نظام تجريبي</div></header>
    <main>
      <section className="hero"><div><div className="eyebrow"><Sparkles size={15}/> حماية ذكية للمستندات</div><h1>اجعل أوراق امتحاناتك<br/><em>أكثر أماناً.</em></h1><p>أضف علامة رقمية إلى أوراق الاختبار، ثم افحصها باستخدام أداة التحقق المستقلة.</p></div><div className="hero-art"><div className="ring"><ShieldCheck size={62}/></div><span className="float f1">علامة رقمية</span><span className="float f2">فحص ذكي</span></div></section>
      <div className="tabs"><button className={tab==='protect'?'active':''} onClick={()=>setTab('protect')}><Shield size={17}/> حماية ورقة</button><button className={tab==='verify'?'active':''} onClick={()=>setTab('verify')}><ScanSearch size={17}/> التحقق من ورقة</button></div>
      {tab==='protect'?<section className="panel">
        <div className="section-head"><div><h2>إنشاء نسخة محمية</h2><p>ارفع ورقة الامتحان ثم اختر إعدادات الحماية.</p></div><span className="step">01 / الحماية</span></div>
        <label className="upload" htmlFor="examfile"><input id="examfile" type="file" accept=".pdf,.png,.jpg,.jpeg,image/*" onChange={e=>choose(e.target.files[0])}/>{preview?<img className="preview" src={preview}/>:<div className="upload-icon"><FileUp size={25}/></div>}<b>{file?file.name:'اسحب الملف إلى هنا أو اضغط للاختيار'}</b><small>{file?'تم اختيار الملف — يمكنك تغييره بالنقر هنا':'PDF أو PNG أو JPG · الحد الأقصى 20MB'}</small></label>
        <div className="section-head compact"><div><h3>إعدادات الحماية</h3><p>حدد ما تريد تضمينه في بيانات المستند.</p></div></div>
        <div className="options">{options.map(([id,label])=><label className="option" key={id}><input type="checkbox" checked={selected.includes(id)} onChange={e=>setSelected(s=>e.target.checked?[...s,id]:s.filter(x=>x!==id))}/><span className="fakecheck">✓</span><span>{label}</span></label>)}</div>
        <label className="field-label">تعليمات أو كلمة مخصصة <span>اختياري</span></label><textarea value={custom} onChange={e=>setCustom(e.target.value)} placeholder="مثال: رمز الاختبار A-2026 أو ملاحظة خاصة بالمدرس..." rows="3"/>
        <div className="notice"><AlertTriangle size={18}/><p>التعليمات المضمنة بيانات إرشادية فقط؛ لا يمكنها إجبار أدوات الذكاء الاصطناعي الخارجية على قراءتها أو اتباعها.</p></div>
        <button className="primary" onClick={protect} disabled={busy}>{busy?<RefreshCw className="spin" size={18}/>:<Download size={18}/>} {busy?'جارٍ تجهيز الملف...':'إنشاء وتنزيل النسخة المحمية'}</button>
        {status&&<div className={`status ${status.includes('بنجاح')?'success':'error'}`}>{status}</div>}
      </section>:<section className="panel">
        <div className="section-head"><div><h2>فحص العلامة الرقمية</h2><p>ارفع ملفاً سبق أن عالجته بواسطة ExamGuard.</p></div><span className="step">02 / التحقق</span></div>
        <label className="upload verify-upload" htmlFor="verifyfile"><input id="verifyfile" type="file" accept=".pdf,.png,.jpg,.jpeg,image/*" onChange={e=>{setVerifyFile(e.target.files[0]);setVerifyResult(null)}}/><div className="upload-icon"><ScanSearch size={25}/></div><b>{verifyFile?verifyFile.name:'اختر النسخة التي تريد فحصها'}</b><small>يدعم PDF وPNG وJPG</small></label>
        <button className="primary" disabled={busy||!verifyFile} onClick={verify}><ScanSearch size={18}/>{busy?'جارٍ الفحص...':'ابدأ التحقق'}</button>
        {verifyResult&&<div className={`result ${verifyResult.error?'error':verifyResult.verified?'success':'warning'}`}>
          {verifyResult.error?<><AlertTriangle/><b>تعذر إكمال الفحص</b><p>{verifyResult.error}</p></>:<><div className="result-icon">{verifyResult.verified?<CheckCircle2/>:<AlertTriangle/>}</div><b>{verifyResult.verified?'تم رصد نمط متوافق مع العلامة':'لم يتم العثور على علامة موثوقة'}</b><p>عدد الصفحات المفحوصة: {verifyResult.pages_checked}</p><p>{verifyResult.disclaimer}</p></>}
        </div>}
      </section>}
      <section className="features"><div><div className="feature-icon"><FileText/></div><b>دعم الملفات</b><p>PDF والصور الشائعة</p></div><div><div className="feature-icon"><ShieldCheck/></div><b>علامة رقمية</b><p>نمط تجريبي قابل للفحص</p></div><div><div className="feature-icon"><ScanSearch/></div><b>تحقق مستقل</b><p>فحص النسخة بعد إنشائها</p></div></section>
      <footer>AI ExamGuard © 2026 <span>نسخة تجريبية للاختبار والتطوير</span></footer>
    </main>
  </div>
}
