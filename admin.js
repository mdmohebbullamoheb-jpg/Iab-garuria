import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, doc, updateDoc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";
import { firebaseConfig, ADMIN_UID } from "./firebase-config.js";
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app),storage=getStorage(app);
const $=id=>document.getElementById(id);let editing=null,newsCache=[];
function message(id,text){$(id).textContent=text;$(id).classList.remove("hidden")}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();try{await signInWithEmailAndPassword(auth,$("email").value,$("password").value);$("loginMessage").classList.add("hidden")}catch(err){message("loginMessage","লগইন ব্যর্থ: ইমেইল বা পাসওয়ার্ড পরীক্ষা করুন।")}});
onAuthStateChanged(auth,user=>{
 if(!user){$("loginPanel").classList.remove("hidden");$("dashboard").classList.add("hidden");return}
 if(!ADMIN_UID||ADMIN_UID.includes("PASTE_")||user.uid!==ADMIN_UID){signOut(auth);message("loginMessage","এই অ্যাকাউন্টটি অ্যাডমিন হিসেবে অনুমোদিত নয়। Firebase config-এ সঠিক ADMIN_UID বসান।");return}
 $("loginPanel").classList.add("hidden");$("dashboard").classList.remove("hidden");loadAdminNews();
});
$("logoutBtn").addEventListener("click",()=>signOut(auth));
async function loadAdminNews(){try{const snap=await getDocs(query(collection(db,"news"),orderBy("createdAt","desc")));newsCache=snap.docs.map(d=>({id:d.id,...d.data()}));$("adminNewsList").innerHTML=newsCache.map(n=>`<div class="news-row"><div><b>${escapeHtml(n.title)}</b><small>${escapeHtml(n.category||"")} · ${n.id}</small></div><div class="row-actions"><button class="secondary" data-edit="${n.id}">সম্পাদনা</button><button class="secondary danger-outline" data-delete="${n.id}">মুছুন</button></div></div>`).join("")||"এখনো কোনো সংবাদ নেই।";
document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editNews(b.dataset.edit));document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>removeNews(b.dataset.delete));
}catch(e){$("adminNewsList").textContent="নিউজ লোড হয়নি। Firestore rules ও কনফিগারেশন পরীক্ষা করুন।"}}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function editNews(id){const n=newsCache.find(x=>x.id===id);if(!n)return;editing=n;$("editId").value=id;$("title").value=n.title||"";$("category").value=n.category||"অন্যান্য";$("summary").value=n.summary||"";$("body").value=n.body||"";$("formTitle").textContent="সংবাদ সম্পাদনা";$("publishBtn").textContent="পরিবর্তন সংরক্ষণ";$("cancelEdit").classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"})}
function resetForm(){$("newsForm").reset();editing=null;$("editId").value="";$("formTitle").textContent="নতুন সংবাদ প্রকাশ";$("publishBtn").textContent="সংবাদ প্রকাশ করুন";$("cancelEdit").classList.add("hidden")}
$("cancelEdit").onclick=resetForm;
$("newsForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("publishBtn");btn.disabled=true;btn.textContent="সংরক্ষণ হচ্ছে...";
try{const file=$("image").files[0];if(file&&file.size>5*1024*1024)throw new Error("ছবির আকার 5 MB-এর বেশি হতে পারবে না।");
let imageUrl=editing?.imageUrl||"",imagePath=editing?.imagePath||"";
if(file){const path=`news/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`,storageRef=ref(storage,path);await uploadBytes(storageRef,file);imageUrl=await getDownloadURL(storageRef);imagePath=path}
const data={title:$("title").value.trim(),category:$("category").value,summary:$("summary").value.trim(),body:$("body").value.trim(),imageUrl,imagePath,updatedAt:serverTimestamp()};
if(editing){await updateDoc(doc(db,"news",editing.id),data)}else{await addDoc(collection(db,"news"),{...data,createdAt:serverTimestamp()})}
message("formMessage",editing?"সংবাদ আপডেট হয়েছে।":"সংবাদ সফলভাবে প্রকাশ হয়েছে।");resetForm();await loadAdminNews();
}catch(err){message("formMessage","সমস্যা হয়েছে: "+(err.message||"আবার চেষ্টা করুন।"))}
finally{btn.disabled=false;btn.textContent=editing?"পরিবর্তন সংরক্ষণ":"সংবাদ প্রকাশ করুন"}});
async function removeNews(id){const n=newsCache.find(x=>x.id===id);if(!n||!confirm("এই সংবাদটি স্থায়ীভাবে মুছে ফেলবেন?"))return;try{await deleteDoc(doc(db,"news",id));if(n.imagePath){try{await deleteObject(ref(storage,n.imagePath))}catch(e){console.warn("ছবি মুছতে পারেনি",e)}}await loadAdminNews()}catch(e){alert("মুছতে সমস্যা হয়েছে। Rules পরীক্ষা করুন।")}}
