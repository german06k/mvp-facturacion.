const $=id=>document.getElementById(id);
let items=[];
let invoices=JSON.parse(localStorage.getItem("frias_invoices")||"[]");

function money(n){return new Intl.NumberFormat("es-DO",{style:"currency",currency:"DOP"}).format(n||0)}
function nextNumber(){return "FAC-"+String(invoices.length+1).padStart(4,"0")}
function reset(){
  items=[{description:"",qty:1,price:0}];
  $("customer").value=""; $("document").value="";
  $("date").value=new Date().toISOString().slice(0,10);
  $("tax").value=18; $("invoiceNumber").textContent=nextNumber();
  render();
}
function render(){
  $("items").innerHTML="";
  items.forEach((it,i)=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td><input placeholder="Producto o servicio" value="${it.description}"></td>
      <td><input type="number" min="1" value="${it.qty}"></td>
      <td><input type="number" min="0" step="0.01" value="${it.price}"></td>
      <td class="item-total">${money(it.qty*it.price)}</td>
      <td><button class="remove" title="Eliminar">×</button></td>`;
    const inputs=tr.querySelectorAll("input");
    inputs[0].oninput=e=>{it.description=e.target.value};
    inputs[1].oninput=e=>{it.qty=Number(e.target.value)||0;render()};
    inputs[2].oninput=e=>{it.price=Number(e.target.value)||0;render()};
    tr.querySelector(".remove").onclick=()=>{items.splice(i,1);if(!items.length)items.push({description:"",qty:1,price:0});render()};
    $("items").appendChild(tr);
  });
  const subtotal=items.reduce((s,x)=>s+x.qty*x.price,0);
  const tax=subtotal*(Number($("tax").value)||0)/100;
  $("subtotal").textContent=money(subtotal); $("taxTotal").textContent=money(tax); $("grandTotal").textContent=money(subtotal+tax);
}
function data(){
  const subtotal=items.reduce((s,x)=>s+x.qty*x.price,0), rate=Number($("tax").value)||0;
  return {number:$("invoiceNumber").textContent,customer:$("customer").value,document:$("document").value,date:$("date").value,taxRate:rate,items:[...items],subtotal,tax:subtotal*rate/100,total:subtotal*(1+rate/100)};
}
function save(){
  const d=data();
  if(!d.customer.trim()){alert("Indica el nombre del cliente.");return}
  invoices.unshift(d);localStorage.setItem("frias_invoices",JSON.stringify(invoices));
  renderSaved(); alert("Factura guardada correctamente.");
  reset();
}
function renderSaved(){
  $("count").textContent=invoices.length;
  $("savedInvoices").innerHTML=invoices.length?invoices.map((x,i)=>`<div class="saved-row">
    <div><strong>${x.number}</strong> · ${x.customer}<div class="muted">${x.date} · ${money(x.total)}</div></div>
    <div class="saved-actions"><button class="btn secondary" onclick="loadInvoice(${i})">Ver</button><button class="btn danger" onclick="deleteInvoice(${i})">Eliminar</button></div>
  </div>`).join(""):"<p class='muted'>Todavía no hay facturas guardadas.</p>";
}
function loadInvoice(i){
  const x=invoices[i]; $("invoiceNumber").textContent=x.number;$("customer").value=x.customer;$("document").value=x.document;$("date").value=x.date;$("tax").value=x.taxRate;items=x.items;render();scrollTo({top:0,behavior:"smooth"});
}
function deleteInvoice(i){if(confirm("¿Eliminar esta factura?")){invoices.splice(i,1);localStorage.setItem("frias_invoices",JSON.stringify(invoices));renderSaved();}}
$("addItem").onclick=()=>{items.push({description:"",qty:1,price:0});render()};
$("tax").oninput=render;$("save").onclick=save;$("print").onclick=()=>window.print();$("clear").onclick=reset;$("newInvoice").onclick=reset;
reset();renderSaved();