function updateRange(price) {
  const section = document.getElementById("range-block");
  section.hidden = !(Number.isFinite(price) && price > 0);
  if (section.hidden) return;
  const band = experiment.groups.find(group => group.end === null || price < group.end);
  const low = Math.max(0, price - band.radius);
  const high = price + band.radius;
  const start = Math.max(0, low - band.radius * 0.6);
  const end = high + band.radius * 0.6;
  const percent = value => 100 * (value - start) / (end - start);
  section.style.setProperty("--low", percent(low) + "%");
  section.style.setProperty("--right", (100 - percent(high)) + "%");
  section.style.setProperty("--point", percent(price) + "%");
  document.getElementById("axis-value").textContent = price.toFixed(2);
  document.getElementById("lower").textContent = low.toFixed(2);
  document.getElementById("upper").textContent = high.toFixed(2);
  document.getElementById("range-note").textContent =
    "按同一预测价位的 " + band.n + " 辆历史测试车计算，取绝对误差的第 80 百分位（" +
    band.radius.toFixed(2) + " 万元）作为上下浮动幅度，下限最低为零。此范围仅供参考。";
}

(() => {
  const get = id => document.getElementById(id);
  const method = get("method"), container = get("experiment-chart");
  const buttons = [...document.querySelectorAll(".chart-tabs button")];
  const models = experiment.models;
  const color = "#96492f", neutral = "#c6b8a6";
  const descriptions = {
    compare: ["七种模型的交叉验证结果", "三折验证 MAE（万元），越低越好。点击横条或选择模型查看详情。"],
    tune: ["调参前后的误差", "比较首组参数与入选参数的三折验证 MAE（万元）。"],
    error: ["实际挂牌价与预测挂牌价", "每个点代表一辆历史测试车，虚线表示预测等于实际。两轴单位均为万元。"],
    distribution: ["历史训练车辆的挂牌价分布", "按价格区间统计 2,341 辆车。横轴为万元，各档含下限、不含上限。"]
  };
  let view = "compare", chart;
  const select = get("detail-model");
  for (const m of models) select.add(new Option(m.name, m.name));
  function modelDetails() {
    const m = models.find(item => item.name === select.value);
    const values = [["初始 MAE",m.initial.toFixed(3)],["最佳 MAE",m.best.toFixed(3)],
      ["误差降幅",((1-m.best/m.initial)*100).toFixed(2)+"%"]];
    get("metric-list").replaceChildren(...values.map(([label,value]) => {
      const group = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label; dd.textContent = value; group.append(dt,dd); return group;
    }));
  }
  function option() {
    const base = {animation:false,color:[color,neutral],textStyle:{color:"#50483e"},
      grid:{left:48,right:24,top:20,bottom:36},tooltip:{confine:true}};
    if (view === "compare" || view === "tune") {
      const tuning = view === "tune";
      const bars = models.map(m => ({value:+m.best.toFixed(3),
        itemStyle:{color:tuning || m.name===select.value ? color : neutral}}));
      base.grid={left:54,right:60,top:tuning?38:8,bottom:28};
      base.tooltip.trigger="axis";
      base.xAxis={type:"value",min:0};
      base.yAxis={type:"category",inverse:true,data:models.map(m=>m.name)};
      base.series=[{name:"最佳 MAE",type:"bar",data:bars,barMaxWidth:17,
        label:{show:true,position:"right",formatter:p=>p.value.toFixed(3)}}];
      if(tuning){
        base.legend={top:0,selectedMode:false};
        base.series.unshift({name:"初始 MAE",type:"bar",data:models.map(m=>+m.initial.toFixed(3)),
          itemStyle:{color:neutral},barMaxWidth:12});
      }
    } else if(view==="error"){
      const limit=Math.ceil(Math.max(...experiment.points.flat())/50)*50;
      const lower=Math.min(0,Math.floor(Math.min(...experiment.points.flat())/10)*10);
      base.grid={left:48,right:20,top:34,bottom:48};
      base.xAxis={type:"value",name:"实际（万元）",nameLocation:"middle",nameGap:27,min:lower,max:limit};
      base.yAxis={type:"value",name:"预测（万元）",min:lower,max:limit};
      base.tooltip.formatter=p=>"实际 "+p.value[0].toFixed(2)+" 万元<br>预测 "+p.value[1].toFixed(2)+" 万元";
      base.series=[{type:"scatter",data:experiment.points,symbolSize:6,itemStyle:{opacity:.58},
        markLine:{symbol:"none",silent:true,label:{show:false},lineStyle:{type:"dashed",color:"#6c655b"},
          data:[[{coord:[lower,lower]},{coord:[limit,limit]}]]}}];
    } else {
      base.grid={left:48,right:12,top:32,bottom:56};
      base.xAxis={type:"category",data:experiment.bins,axisLabel:{interval:0,rotate:35,fontSize:11}};
      base.yAxis={type:"value",name:"车辆数"};
      base.series=[{name:"车辆数",type:"bar",data:experiment.counts,barMaxWidth:64,
        label:{show:true,position:"top",fontSize:11}}];
    }
    return base;
  }
  function render() {
    if (!method.open || !container.clientWidth) return;
    if(!chart){
      chart=echarts.init(container,null,{renderer:"svg"});
      chart.on("click", event=>{
        if((view==="compare"||view==="tune") && event.componentType==="series"){
          select.value=event.name;render();
        }
      });
    }
    const [title,note]=descriptions[view];
    get("chart-title").textContent=title; get("chart-note").textContent=note;
    container.setAttribute("aria-label",title+"。"+note);
    get("model-details").hidden= view!=="compare" && view!=="tune";
    modelDetails(); chart.resize(); chart.setOption(option(),true);
  }
  function activate(button) {
    view=button.dataset.view;
    for(const item of buttons){
      item.setAttribute("aria-selected",String(item===button));
      item.tabIndex=item===button?0:-1;
    }
    get("chart-panel").setAttribute("aria-labelledby",button.id);
    render();
  }
  buttons.forEach((button,index)=>{
    button.addEventListener("click",()=>activate(button));
    button.addEventListener("keydown",event=>{
      const target={ArrowLeft:(index+3)%4,ArrowRight:(index+1)%4,Home:0,End:3}[event.key];
      if(target===undefined)return;
      event.preventDefault();buttons[target].focus();activate(buttons[target]);
    });
  });
  select.addEventListener("change",render);
  method.addEventListener("toggle",render);
  document.querySelector('a[href="#method"]').addEventListener("click",()=>{method.open=true;});
  new ResizeObserver(()=>{if(chart && method.open)chart.resize();}).observe(container);
  render();
})();
