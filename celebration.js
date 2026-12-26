/* A short perfect-ten finale. Time-based, cancellable, never blocks input. */
(function(root){
  const defaultColours=['#a4dbc0','#f6b48b','#f1ecdf','#d0b8ef','#edcf83'];
  const finishPalettes={
    mint:['#d0f2df','#93c9b4','#f1ecdf','#74b39c','#f6b48b'],
    grass:['#b7d48c','#7fab69','#e6f5c9','#f1ecdf','#d9e89b'],
    rose:['#efc2ac','#d49a83','#f6d8c6','#f1ecdf','#e5a889'],
    bronze:['#edc399','#c88a55','#f7dbb8','#a76436','#f1ecdf'],
    silver:['#e7eff3','#aebbc6','#ffffff','#cfdce3','#9aa9b7'],
    gold:['#fae69e','#deb44e','#fff4c7','#f5d06e','#f1ecdf'],
    platinum:['#ffffff','#d8e5ee','#f6e8ff','#a9d3d8','#dce7f2'],
    cherry:['#e07b8e','#ad3a52','#ffd4dc','#f1ecdf','#f6b48b'],
    cobalt:['#6b96c8','#3b689e','#c9def5','#f1ecdf','#a4dbc0'],
    marble:['#fcfaf2','#deded4','#ffffff','#c4cdc7','#f6b48b'],
    ocean:['#9be4dd','#5da9c2','#d9f7f4','#79c7cf','#f1ecdf'],
    sakura:['#f5d6e0','#dfa6bd','#ffeef4','#f8bed0','#ffffff'],
    flurry:['#e8f8fc','#a5d0e4','#ffffff','#cbe8f5','#89bed8'],
    sunset:['#f3cb9b','#e9a8a0','#b598bd','#ffdbbd','#f6b48b'],
    honeycomb:['#f0ce7e','#dba64f','#ffe9ab','#f7d88b','#f1ecdf'],
    obsidian:['#acc6ca','#e2f1ef','#60727a','#a4dbc0','#f6b48b'],
    neon:['#c2f87c','#b4ea68','#e3ffba','#7ef0a6','#f1ecdf'],
    lava:['#ff9b4a','#f16f3b','#ffdab4','#f6b48b','#e85d35'],
    blueprint:['#79b2ec','#3c79c2','#f2f8ff','#9fd0ff','#a4dbc0'],
    citrine:['#ffd970','#f0a63b','#fff2be','#f6c453','#f1ecdf'],
    galaxy:['#c5a8f0','#9681bb','#fff2fe','#7b68a6','#a4dbc0'],
    rainbow:['#ffc1bf','#ffe2a6','#c4e6b2','#b2e1eb','#d1bdf0'],
    aurora:['#a6f5c4','#7dc9ae','#c9b3f0','#57b89c','#e6ffed'],
    holographic:['#e6d4ef','#b2dce0','#f5e9a8','#d3b3e7','#b8ece0'],
    eclipse:['#f5c872','#ffefc8','#d99b38','#f6b48b','#ffffff'],
    moonstone:['#a2d9e7','#d5cbe4','#f7ffff','#e4dff0','#f5f3e8']
  };
  function paletteFor(finish){return finishPalettes[finish]||defaultColours;}
  function particles(width,height,{chill=false,finish='ivory',random=Math.random}={}){
    const colours=paletteFor(finish);
    const out=[],bursts=chill?1:3;
    for(let b=0;b<bursts;b++){
      const x=width*(bursts===1?.5:(width>650?[.36,.64,.5]:[.25,.73,.5])[b]),y=Math.min(height*.32,260)+b*15;
      for(let i=0;i<(chill?16:22);i++){
        const angle=i/(chill?16:22)*Math.PI*2,speed=75+random()*100;
        out.push({kind:'spark',x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,start:120+b*250,life:650,colour:colours[(i+b)%colours.length],spin:0});
      }
    }
    for(let i=0;i<(chill?24:48);i++)out.push({kind:'paper',x:width*(.12+random()*.76),y:-20-random()*60,vx:(random()-.5)*30,vy:70+random()*70,start:450+random()*200,life:1300,colour:colours[i%colours.length],spin:(random()-.5)*6});
    return out;
  }
  function create({root,reduced=()=>false,request=fn=>requestAnimationFrame(fn),cancel=id=>cancelAnimationFrame(id),now=()=>performance.now(),size=()=>({width:innerWidth,height:innerHeight,dpr:Math.min(2,devicePixelRatio||1)})}){
    let raf=0;
    function stop(){if(raf)cancel(raf);raf=0;if(root){root.replaceChildren();root.classList.add('hidden');}}
    function start(options={}){
      stop();if(!root||reduced())return false;
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return false;
      const {width,height,dpr}=size();canvas.width=width*dpr;canvas.height=height*dpr;canvas.setAttribute('aria-hidden','true');ctx.scale(dpr,dpr);
      root.appendChild(canvas);root.classList.remove('hidden');
      const items=particles(width,height,options),began=now();
      function frame(){
        const elapsed=now()-began;if(elapsed>=2000||reduced()){stop();return;}
        ctx.clearRect(0,0,width,height);
        for(const p of items){
          const age=elapsed-p.start;if(age<0||age>p.life)continue;
          const t=age/1000,fade=Math.min(1,(p.life-age)/250),x=p.x+p.vx*t,y=p.y+p.vy*t+(p.kind==='paper'?45:25)*t*t;
          ctx.save();ctx.globalAlpha=Math.max(0,fade);ctx.fillStyle=p.colour;ctx.translate(x,y);ctx.rotate(t*p.spin);
          if(p.kind==='spark'){ctx.strokeStyle=p.colour;ctx.lineWidth=1.3;ctx.shadowColor=p.colour;ctx.shadowBlur=4;ctx.beginPath();ctx.moveTo(-p.vx*.04,-p.vy*.04);ctx.lineTo(0,0);ctx.stroke();ctx.beginPath();ctx.arc(0,0,2,0,Math.PI*2);ctx.fill();}
          else ctx.fillRect(-3,-5,6,10*Math.cos(t*5));ctx.restore();
        }
        raf=request(frame);
      }
      raf=request(frame);return true;
    }
    return {start,stop};
  }
  const api={particles,paletteFor,create};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AddOneCelebration=api;
})(typeof window!=='undefined'?window:globalThis);
