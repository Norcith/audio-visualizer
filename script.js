const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas
const colorCanvas = document.getElementById("color"); // the tag we draw our visualizer to
const colctx = colorCanvas.getContext("2d"); // allows us to draw to the canvas

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data
let rotation = 0;
let songColor;
let songColorArray = [];


file.addEventListener("change", () => {
    if (!file.files.length) return;
    audio.src = URL.createObjectURL(file.files[0]);
});

audio.addEventListener("play", () => {
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 128; // scary fast fourier transform, the math that lets this happen
        analyzer.smoothingTimeConstant = 0.75;
        
        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!
        
        draw();
    }
    
    audioCtx.resume();
});


function draw() {
    let colors = [];
    rotation = rotation ? rotation - 0.01 : 360
    analyzer.getByteFrequencyData(data);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles
    
    const radius = canvas.width / data.length / 2;

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        const circumference = Math.PI * 2 / 256 * data[i] /2 
        ctx.beginPath();

        ctx.arc(canvas.width/2, canvas.height/2, (data.length-i)*radius, circumference - rotation, circumference* -1 - rotation);
        newColor = 256-data[i];
        colors.push(newColor);
        ctx.strokeStyle = `hsl(${newColor}, 90%, 60%)`;
        ctx.lineWidth = canvas.width/2/data.length;

        ctx.stroke();

    }
    const thisAverage = colors.reduce((sum, num) => sum + num, 0) / colors.length;
    songColorArray.push(thisAverage);
    songColor = songColorArray.reduce((sum, num) => sum + num, 0) / songColorArray.length;
    
    colctx.fillStyle = `hsl(${songColor}, 90%, 60%)`;
    colctx.fillRect(0, 0, canvas.width, canvas.height);

    requestAnimationFrame(draw);
}

