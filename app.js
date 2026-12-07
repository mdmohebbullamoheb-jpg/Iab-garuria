import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const $ = id => document.getElementById(id);
$("today").textContent = new Intl.DateTimeFormat("bn-BD",{dateStyle:"full"}).format(new Date());
$("year").textContent = new Date().getFullYear();

let allNews = [], selectedCategory = "সব";
const fallback = "https://placehold.co/900x550/e8f1eb/17613e?text=IAB+Garuria";
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function dateText(value){try{return value?.toDate ? value.toDate().toLocaleDateString("bn-BD") : new Date(value).toLocaleDateString("bn-BD")}catch{return ""}}
function card(n){return `<article class="news-card" data-id="${safe(n.id)}"><img src="${safe(n.imageUrl||fallback)}" alt="" onerror="this.src='${fallback}'"><div class="news-copy"><span class="category-tag">${safe(n.category||"সাধারণ")}</span><h3>${safe(n.title)}</h3><p>${safe(n.summary||"")}</p><div class="meta">${dateText(n.createdAt)}</div></div></article>`}
function showArticle(n){
  $("featured").classList.add("hidden");$("newsSection").classList.add("hidden");$("articleView").classList.remove("hidden");
  $("articleContent").innerHTML=`<span class="category-tag">${safe(n.category||"সাধারণ")}</span><h1>${safe(n.title)}</h1><div class="meta">প্রকাশ: ${dateText(n.createdAt)}</div>${n.imageUrl?`<img src="${safe(n.imageUrl)}" alt="">`:""}<div class="article-body">${safe(n.body||n.summary||"")}</div>`;
  $("articleView").scrollIntoView({behavior:"smooth"});
}
function render(list){
 const featured=list[0];
 $("featured").innerHTML=featured?`<div class="featured-card" data-id="${safe(featured.id)}"><img src="${safe(featured.imageUrl||fallback)}" onerror="this.src='${fallback}'" alt=""><div class="featured-copy"><span class="category-tag">${safe(featured.category||"সাধারণ")}</span><h3>${safe(featured.title)}</h3><p>${safe(featured.summary||"")}</p><div class="meta">${dateText(featured.createdAt)}</div><b>বিস্তারিত পড়ুন →</b></div></div>`:`<p class="muted">এখনো কোনো সংবাদ প্রকাশিত হয়নি।</p>`;
 const rest=list.slice(featured?1:0);
 $("newsGrid").innerHTML=rest.map(card).join("");
 $("newsCount").textContent=`মোট ${list.length}টি সংবাদ`;
 $("emptyState").classList.toggle("hidden",list.length>0);
 $("tickerText").textContent=list.slice(0,6).map(n=>n.title).join("  •  ")||"সর্বশেষ সংবাদ জানতে IAB Garuria-এর সঙ্গে থাকুন";
 document.querySelectorAll("[data-id]").forEach(el=>el.addEventListener("click",()=>{const n=allNews.find(x=>x.id===el.dataset.id);if(n)showArticle(n)}));
}
function applyFilters(){
 const term=$("searchInput").value.trim().toLowerCase();
 const filtered=allNews.filter(n=>(selectedCategory==="সব"||n.category===selectedCategory)&&(`${n.title} ${n.summary} ${n.body}`).toLowerCase().includes(term));
 $("listTitle").textContent=selectedCategory==="সব"?"সকল সংবাদ":selectedCategory+" সংবাদ";
 render(filtered);
}
async function loadNews(){
 try{
  const snap=await getDocs(query(collection(db,"news"),orderBy("createdAt","desc")));
  allNews=snap.docs.map(d=>({id:d.id,...d.data()}));
  $("categoryList").innerHTML=["জাতীয়","রাজনীতি","সারাদেশ","বাকেরগঞ্জ","গারুড়িয়া","ইসলাম","খেলাধুলা","আন্তর্জাতিক"].map(c=>`<button class="category-button" data-cat="${c}">${c} সংবাদ →</button>`).join("");
  document.querySelectorAll("[data-cat]").forEach(b=>b.addEventListener("click",()=>chooseCategory(b.dataset.cat)));
  render(allNews);
 }catch(e){console.error(e);$("featured").innerHTML='<p class="muted">সংবাদ লোড করা যায়নি। Firebase কনফিগারেশন ও Firestore Rules পরীক্ষা করুন।</p>';$("newsGrid").innerHTML=""}
}
function chooseCategory(c){selectedCategory=c;document.querySelectorAll(".nav-inner a").forEach(a=>a.classList.toggle("active",a.dataset.category===c));$("articleView").classList.add("hidden");$("featured").classList.remove("hidden");applyFilters()}
document.querySelectorAll(".nav-inner a").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();chooseCategory(a.dataset.category)}));
$("searchBtn").addEventListener("click",applyFilters);
$("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")applyFilters()});
$("backBtn").addEventListener("click",()=>{$("articleView").classList.add("hidden");$("featured").classList.remove("hidden");$("newsGrid").scrollIntoView({behavior:"smooth"})});
loadNews();
