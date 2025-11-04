// DOM Elements
const textInput = document.getElementById('textInput');
const animationStyle = document.getElementById('animationStyle');
const duration = document.getElementById('duration');
const fontSize = document.getElementById('fontSize');
const textColor = document.getElementById('textColor');
const bgColor = document.getElementById('bgColor');
const fontFamily = document.getElementById('fontFamily');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const previewCanvas = document.getElementById('previewCanvas');
const previewVideo = document.getElementById('previewVideo');
const placeholderText = document.getElementById('placeholderText');
const progressContainer = document.getElementById('progressContainer');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const btnText = document.querySelector('.btn-text');
const btnLoader = document.querySelector('.btn-loader');

// Canvas setup
const ctx = previewCanvas.getContext('2d');
let videoBlob = null;
let mediaRecorder = null;
let recordedChunks = [];

// Set canvas size
function setCanvasSize() {
    previewCanvas.width = 1920;
    previewCanvas.height = 1080;
}

setCanvasSize();

// Animation functions
const animations = {
    fade: (progress, text, x, y, maxFontSize, color, font) => {
        ctx.globalAlpha = progress;
        ctx.fillStyle = color;
        ctx.font = `${maxFontSize}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
        ctx.globalAlpha = 1;
    },
    
    slide: (progress, text, x, y, maxFontSize, color, font) => {
        const slideX = x - (1 - progress) * 500;
        ctx.fillStyle = color;
        ctx.font = `${maxFontSize}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, slideX, y);
    },
    
    typewriter: (progress, text, x, y, maxFontSize, color, font) => {
        const chars = Math.floor(text.length * progress);
        const displayText = text.substring(0, chars);
        ctx.fillStyle = color;
        ctx.font = `${maxFontSize}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayText, x, y);
        
        // Blinking cursor
        if (chars < text.length && Math.floor(progress * 20) % 2 === 0) {
            const textWidth = ctx.measureText(displayText).width;
            ctx.fillRect(x + textWidth / 2 + 5, y - maxFontSize / 2, 3, maxFontSize);
        }
    },
    
    zoom: (progress, text, x, y, maxFontSize, color, font) => {
        const scale = 0.5 + (progress * 0.5);
        const currentSize = maxFontSize * scale;
        ctx.globalAlpha = progress;
        ctx.fillStyle = color;
        ctx.font = `${currentSize}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
        ctx.globalAlpha = 1;
    },
    
    bounce: (progress, text, x, y, maxFontSize, color, font) => {
        let bounceY = y;
        if (progress < 0.5) {
            bounceY = y - Math.sin(progress * Math.PI * 2) * 100;
        }
        ctx.fillStyle = color;
        ctx.font = `${maxFontSize}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, bounceY);
    }
};

// Draw frame
function drawFrame(progress, text, animation, bg, color, size, font) {
    // Clear canvas
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
    
    // Draw text with animation
    const x = previewCanvas.width / 2;
    const y = previewCanvas.height / 2;
    
    animations[animation](progress, text, x, y, size, color, font);
}

// Generate video using canvas animation
async function generateVideo() {
    const text = textInput.value.trim();
    if (!text) {
        alert('Please enter some text!');
        return;
    }
    
    // Get settings
    const animationType = animationStyle.value;
    const videoDuration = parseInt(duration.value) * 1000; // Convert to ms
    const textSize = parseInt(fontSize.value);
    const textColorValue = textColor.value;
    const bgColorValue = bgColor.value;
    const fontFamilyValue = fontFamily.value;
    
    // UI updates
    generateBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'block';
    downloadBtn.style.display = 'none';
    placeholderText.style.display = 'none';
    previewCanvas.style.display = 'block';
    previewVideo.style.display = 'none';
    progressContainer.style.display = 'block';
    progressBar.style.width = '0%';
    
    try {
        // Setup MediaRecorder
        const stream = previewCanvas.captureStream(30); // 30 FPS
        recordedChunks = [];
        
        mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9',
            videoBitsPerSecond: 2500000
        });
        
        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };
        
        mediaRecorder.onstop = () => {
            videoBlob = new Blob(recordedChunks, { type: 'video/webm' });
            const videoUrl = URL.createObjectURL(videoBlob);
            
            previewVideo.src = videoUrl;
            previewCanvas.style.display = 'none';
            previewVideo.style.display = 'block';
            downloadBtn.style.display = 'block';
            progressContainer.style.display = 'none';
            
            generateBtn.disabled = false;
            btnText.style.display = 'block';
            btnLoader.style.display = 'none';
        };
        
        // Start recording
        mediaRecorder.start();
        
        // Animate
        const fps = 30;
        const totalFrames = (videoDuration / 1000) * fps;
        let currentFrame = 0;
        
        const animate = () => {
            if (currentFrame >= totalFrames) {
                mediaRecorder.stop();
                return;
            }
            
            const progress = currentFrame / totalFrames;
            drawFrame(progress, text, animationType, bgColorValue, textColorValue, textSize, fontFamilyValue);
            
            // Update progress
            const percentage = Math.round(progress * 100);
            progressBar.style.width = percentage + '%';
            progressText.textContent = `Generating video... ${percentage}%`;
            
            currentFrame++;
            requestAnimationFrame(animate);
        };
        
        animate();
        
    } catch (error) {
        console.error('Error generating video:', error);
        alert('Error generating video. Please try again.');
        generateBtn.disabled = false;
        btnText.style.display = 'block';
        btnLoader.style.display = 'none';
        progressContainer.style.display = 'none';
    }
}

// Download video
function downloadVideo() {
    if (!videoBlob) {
        alert('No video to download!');
        return;
    }
    
    const url = URL.createObjectURL(videoBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `text-video-${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Event listeners
generateBtn.addEventListener('click', generateVideo);
downloadBtn.addEventListener('click', downloadVideo);

// Preview on input change (show static preview)
function showStaticPreview() {
    const text = textInput.value.trim() || 'Preview';
    const textSize = parseInt(fontSize.value);
    const textColorValue = textColor.value;
    const bgColorValue = bgColor.value;
    const fontFamilyValue = fontFamily.value;
    
    drawFrame(1, text, 'fade', bgColorValue, textColorValue, textSize, fontFamilyValue);
}

textInput.addEventListener('input', showStaticPreview);
fontSize.addEventListener('input', showStaticPreview);
textColor.addEventListener('input', showStaticPreview);
bgColor.addEventListener('input', showStaticPreview);
fontFamily.addEventListener('change', showStaticPreview);

// Initial preview
showStaticPreview();
