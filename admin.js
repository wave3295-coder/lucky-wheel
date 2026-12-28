const socket=io();const $=id=>document.getElementById(id);let connected=false;let state=null;
function status(text,ok=false){$("connection").textContent=text;$("connection").classList.toggle("online",ok)}
function join(){status("กำลังเชื่อมต่อ…");socket.emit("join",{room:$("room").value,role:"admin",pin:$("pin").value},res=>{if(!res.ok){status("เชื่อมต่อไม่สำเร็จ");$("message").textContent=res.error;connected=false;return}connected=true;state=res.state;status("ออนไลน์ · "+state.id,true);render(state);$("message").textContent="เชื่อมต่อสำเร็จ แชร์รหัสห้องให้จอคอมพิวเตอร์"});}
$("connect").onclick=join;socket.on("connect",()=>{if($("pin").value)join()});socket.on("disconnect",()=>{connected=false;status("ขาดการเชื่อมต่อ")});socket.on("state",s=>{state=s;render(s)});
function render(s){$("names").value=s.names.join("\n");$("count").textContent=s.names.length+" รายชื่อ";$("winner").textContent=s.spinning?"กำลังสุ่ม...":(s.winner||"พร้อมหมุน!");$("spin").disabled=!connected||s.spinning||!s.names.length;$("removeWinner").disabled=!connected||s.spinning||!s.winner||!s.names.includes(s.winner);$("lockName").innerHTML='<option value="">เลือกชื่อที่จะล็อก</option>'+s.names.map(n=>`<option>${escapeHtml(n)}</option>`).join("");$("lockState").textContent=s.locked?"ล็อกผลรอบถัดไปแล้ว":"ยังไม่ได้ล็อกผล";$("history").innerHTML=s.history.map(h=>`<li>${escapeHtml(h.name)}</li>`).join("")}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("saveNames").onclick=()=>socket.emit("updateNames",$("names").value.split(/\r?\n/));
$("shuffle").onclick=()=>{const a=$("names").value.split(/\r?\n/).filter(x=>x.trim());for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}$("names").value=a.join("\n");socket.emit("updateNames",a)};
$("spin").onclick=()=>socket.emit("spin");
$("removeWinner").onclick=()=>{if(state?.winner&&confirm("ลบชื่อผู้ที่สุ่มได้ "+state.winner+" ออกจากรายชื่อบนวงล้อใช่หรือไม่?"))socket.emit("removeWinner")};
$("lock").onclick=()=>{if(!$("lockName").value){$("message").textContent="กรุณาเลือกชื่อก่อนล็อกผล";return}socket.emit("lockWinner",$("lockName").value)};
$("unlock").onclick=()=>socket.emit("unlockWinner");
$("clear").onclick=()=>{if(confirm("ล้างประวัติผลการหมุน?"))socket.emit("clearHistory")};
if(new URLSearchParams(location.search).has("room"))$("room").value=new URLSearchParams(location.search).get("room");