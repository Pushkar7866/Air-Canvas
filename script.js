console.log("Script loaded!");

const startbtn = document.querySelector("#startbtn");
const resetbtn = document.querySelector("#resetbtn");
const stopbtn = document.querySelector("#stopbtn");
const video = document.querySelector("#video");
const controls = document.querySelector(".controls");
const color = document.querySelector("#colorpicker");
const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d");

let presentstream = null;
let presentcolor = "#ff0000";
let detector = null;
let animationId = null;
let prevX = null;
let prevY = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

startbtn.addEventListener("click", startcamera);
resetbtn.addEventListener("click", clearscreen);
stopbtn.addEventListener("click", stopcamera);
color.addEventListener("change", colorchange);

async function startcamera() {
    console.log("Button clicked!");
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: true
        });
        presentstream = stream;
        video.srcObject = stream;
        await video.play();
        video.width=640;
        video.height=480;
        startbtn.classList.add("hidden");
        controls.classList.remove("hidden");
        await HandTracking();
    } catch (error) {
        alert("Camera access denied");
        console.log(error);
    }
}

async function HandTracking() {
    console.log("HandTracking start!");
    const model = handPoseDetection.SupportedModels.MediaPipeHands;
    detector = await handPoseDetection.createDetector(model, {
        runtime: 'tfjs',
        modelType: 'lite',
        maxHands: 1
    });
    console.log("MODEL LOADED!");

    async function detect() {
        if (video.readyState >= 4) {
            const hands = await detector.estimateHands(video);
            console.log("Hands:", hands.length);

            if (!hands || hands.length === 0) {
                prevX = null;
                prevY = null;
            } else {
                const kp = hands[0].keypoints;
                const videoRect = video.getBoundingClientRect();
                console.log("KP8 full",kp[8]);
                console.log("All keypoints:",kp);

                let x = canvas.width - (kp[8].x * canvas.width / 640);
                let y = kp[8].y * canvas.height / 480;

                //console.log("X:", Math.round(x), "Y:", Math.round(y));

                //ctx.fillStyle = presentcolor;
                //ctx.beginPath();
                //ctx.arc(x, y, 20, 0, Math.PI * 2);
                //ctx.fill();

                if (prevX !== null) {
                    ctx.beginPath();
                    ctx.moveTo(prevX, prevY);
                    ctx.lineTo(x, y);
                    ctx.strokeStyle = presentcolor;
                    ctx.lineWidth = 15;
                    ctx.lineCap = "round";
                    ctx.stroke();
                }

                prevX = x;
                prevY = y;
                //animationId=requestAnimationFrame(detect);
                //await tf.nextFrame();
            }
        }
        animationId = requestAnimationFrame(detect);
    }
    detect();
}

function stopcamera() {
    if (presentstream) {
        presentstream.getTracks().forEach(track => track.stop());
        video.srcObject = null;
        presentstream = null;
    }
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    controls.classList.add("hidden");
    startbtn.classList.remove("hidden");
    prevX = null;
    prevY = null;
}

function colorchange(evt) {
    presentcolor = evt.target.value;
}

function clearscreen() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}