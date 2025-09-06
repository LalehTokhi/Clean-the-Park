const trashTypes=["🍌","🍕","💩","🥑","🤡"];
let level=1,maxLevel=10,trashCount=3,recycled=0;
let trashes=[];

const levelDisplay=document.getElementById("levelDisplay");
const message=document.getElementById("message");
const bin=document.getElementById("bin");
const catchSound=document.getElementById("catchSound");
const bgMusic=document.getElementById("bgMusic");

let mouseX=0,mouseY=0;

function updateLevel(){
    levelDisplay.textContent=`Level ${level} / ${maxLevel}`;
}

function showMessage(text){
    message.textContent=text;
    message.style.opacity=1;
    setTimeout(()=>message.style.opacity=0,2000);
}

// Start background music on first click
document.body.addEventListener("click",()=>{
    if(bgMusic.paused) bgMusic.play().catch(e=>console.log(e));
},{once:true});

function createTrash(num){
    trashes=[];
    for(let i=0;i<num;i++){
        const trash=document.createElement("div");
        trash.classList.add("trash");
        trash.textContent=trashTypes[Math.floor(Math.random()*trashTypes.length)];
        trash.style.left=Math.random()*(window.innerWidth-100)+"px";
        trash.style.top=Math.random()*(window.innerHeight-150)+"px";

        // Dragging with mouse
        let offsetX,offsetY,dragging=false;
        trash.addEventListener("mousedown",(e)=>{
            dragging=true;
            offsetX=e.clientX-trash.getBoundingClientRect().left;
            offsetY=e.clientY-trash.getBoundingClientRect().top;
            trash.style.cursor="grabbing";
        });

        document.addEventListener("mousemove",(e)=>{
            if(dragging){
                trash.style.left=e.clientX-offsetX+"px";
                trash.style.top=e.clientY-offsetY+"px";
            }
        });

        document.addEventListener("mouseup",(e)=>{
            if(dragging){
                dragging=false;
                trash.style.cursor="grab";
                checkDrop(trash);
            }
        });

        document.body.appendChild(trash);
        trashes.push(trash);
    }
}

// Trash movement/escape
function animateTrash(){
    trashes.forEach(trash=>{
        const rect=trash.getBoundingClientRect();
        let x=parseFloat(trash.style.left);
        let y=parseFloat(trash.style.top);

        const speed=Math.min(0.2+level*0.3,2.5);
        const dx=rect.left-mouseX;
        const dy=rect.top-mouseY;
        const dist=Math.sqrt(dx*dx+dy*dy);
        if(dist<120){
            x+=dx/(20/speed);
            y+=dy/(20/speed);
        }else{
            x+=Math.random()*speed-speed/2;
            y+=Math.random()*speed-speed/2;
        }
        x=Math.max(0,Math.min(window.innerWidth-50,x));
        y=Math.max(0,Math.min(window.innerHeight-50,y));
        trash.style.left=x+"px";
        trash.style.top=y+"px";
    });
    requestAnimationFrame(animateTrash);
}

// Mouse position for escape
document.addEventListener("mousemove",e=>{
    mouseX=e.clientX;
    mouseY=e.clientY;
});

// Check drop in bin
function checkDrop(trash){
    const tRect=trash.getBoundingClientRect();
    const bRect=bin.getBoundingClientRect();
    if(tRect.right>bRect.left && tRect.left<bRect.right &&
       tRect.bottom>bRect.top && tRect.top<bRect.bottom){
           trash.remove();
           recycled++;
           bin.classList.add("active");
           setTimeout(()=>bin.classList.remove("active"),200);
           catchSound.currentTime=0;
           catchSound.play().catch(e=>console.log(e));

           if(recycled>=trashCount){
               if(level>=maxLevel){
                   showMessage("🎉 You cleaned the whole park! 🎉");
                   return;
               }
               level++;
               recycled=0;
               trashCount+=2;
               showMessage("🎉 Level Complete! 🎉");
               updateLevel();
               setTimeout(()=>{
                   showMessage(`Level ${level} Start!`);
                   createTrash(trashCount);
               },2000);
           }
       }
}

// Initialize
updateLevel();
showMessage("Level 1 Start!");
createTrash(trashCount);
animateTrash();