const el = id => document.getElementById(id);
function options(id, values, prompt) {
  const select = el(id);
  select.replaceChildren(new Option(prompt, ""));
  for (const value of values) select.add(new Option(value, value));
}
const unique = values => [...new Set([...values.filter(v => v && v !== "未知"), "未知"])];
options("brand", unique(Object.keys(fitted.cats["品牌"])), "选择品牌");
options("city", unique(Object.keys(fitted.cats["城市"])), "选择城市");
options("gear", unique(Object.keys(fitted.cats["变速箱"])), "选择变速箱");
function seriesOptions() {
  options("series", unique(fitted.series[el("brand").value] || []), "选择车系");
  el("series").disabled = !el("brand").value;
}
seriesOptions();
el("brand").addEventListener("change", seriesOptions);
el("year").max = new Date().getFullYear() + 1;
<<<<<<< HEAD
function clearResult() {
=======
function clearResult() {
>>>>>>> refs/remotes/origin/main
  el("range-block").hidden = true;
  el("price").textContent = "—";
  el("status").textContent = "点击估算，生成本次估价单";
  el("outcar").textContent = "待估车辆";
  el("outkm").textContent = el("outage").textContent = "—";
}
el("car").addEventListener("input", clearResult);
el("car").addEventListener("change", clearResult);
el("sample").onclick = () => {
  el("brand").value = "奔驰"; seriesOptions();
  const sample = {series:"S级", city:"苏州", gear:"自动", mileage:150000, age:16, year:2008, engine:3.5};
  for (const [key,value] of Object.entries(sample)) el(key).value = value;
  clearResult(); el("status").textContent = "已载入示例车，点击估算查看结果";
};
el("car").onsubmit = event => {
  event.preventDefault();
  const km = el("mileage").valueAsNumber, age = el("age").valueAsNumber;
  const optional = id => el(id).value === "" ? null : el(id).valueAsNumber;
  const row = {"品牌":el("brand").value,"车系":el("series").value,"城市":el("city").value,"变速箱":el("gear").value,
    "里程":km,"车龄":age,"年均里程":km/Math.max(age,1),"款型年":optional("year"),"排量":optional("engine")};
  const price = predict(row);
  el("price").textContent = price > 0 && Number.isFinite(price) ? price.toFixed(2) : "—";
  el("status").textContent = price <= 0 || !Number.isFinite(price) ? "该组合未得到有效的挂牌价估计" :
    km < 100 || km > 280000 || age < 0.08 || age > 17.92 ? "预测挂牌价 · 车龄或里程超出训练范围" : "预测挂牌价";
<<<<<<< HEAD
  updateRange(price);
=======
  updateRange(price);
>>>>>>> refs/remotes/origin/main
  el("outcar").textContent = [row["品牌"],row["车系"]].join(" · ");
  el("outkm").textContent = km.toLocaleString("zh-CN")+" 公里";
  el("outage").textContent = age+" 年";
  if (matchMedia("(max-width:720px)").matches) document.querySelector(".sheet").scrollIntoView({block:"start"});
<<<<<<< HEAD
};
=======
};
>>>>>>> refs/remotes/origin/main
