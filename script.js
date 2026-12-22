const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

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
        analyzer.smoothingTimeConstant = 0.25;
        
        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!
        
        draw();
    }
    
    audioCtx.resume();
});


function draw() {
    analyzer.getByteFrequencyData(data);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles
    
    const barWidth = canvas.width / data.length; // define a bar width

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        const height = data[i];
        ctx.fillStyle = `hsl(${128-height/2}, 90%, 60%)`;
        ctx.fillRect(
            i * barWidth,
            canvas.height/2 - height/2,
            barWidth,
            height
        ); // create one bar!
        ctx.fillRect(
            i * barWidth,
            canvas.height/2 - height/2,
            barWidth,
            height
        ); // create one bar!
    }
    requestAnimationFrame(draw);
}

