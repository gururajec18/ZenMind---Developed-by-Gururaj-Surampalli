document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const stepIntro = document.getElementById('step-intro');
    const stepCamera = document.getElementById('step-camera');
    const stepQuestionnaire = document.getElementById('step-questionnaire');
    const stepResults = document.getElementById('step-results');

    // Camera Elements
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('canvas');
    const capturedImage = document.getElementById('captured-image');
    const faceGuide = document.getElementById('face-guide');
    const analysisOverlay = document.getElementById('analysis-overlay');
    const analysisStatus = document.getElementById('analysis-status');
    const analysisProgress = document.getElementById('analysis-progress');

    // Buttons
    const btnStart = document.getElementById('btn-start');
    const btnCapture = document.getElementById('btn-capture');
    const btnRetake = document.getElementById('btn-retake');
    const btnAnalyze = document.getElementById('btn-analyze');
    const btnRestart = document.getElementById('btn-restart');

    // Form
    const stressForm = document.getElementById('stress-form');

    // Variables
    let stream = null;
    let faceAnalysisScore = 0; // 0 (calm) to 10 (stressed)
    
    // --- Navigation Functions ---
    const showStep = (stepElement) => {
        document.querySelectorAll('.step').forEach(el => el.classList.add('hidden'));
        stepElement.classList.remove('hidden');
    };

    // --- Step 1: Start ---
    btnStart.addEventListener('click', async () => {
        showStep(stepCamera);
        await startCamera();
    });

    // --- Step 2: Camera Functions ---
    const startCamera = async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
            video.srcObject = stream;
            
            // Reset UI
            video.classList.remove('hidden');
            faceGuide.classList.remove('hidden');
            capturedImage.classList.add('hidden');
            btnCapture.classList.remove('hidden');
            btnRetake.classList.add('hidden');
            btnAnalyze.classList.add('hidden');
        } catch (err) {
            console.error("Camera access error:", err);
            alert("Unable to access the camera. Please ensure you have given permission.");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
    };

    btnCapture.addEventListener('click', () => {
        // Draw video frame to canvas
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        
        // Mirror horizontally so it matches the mirrored video
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Show image
        const imgData = canvas.toDataURL('image/jpeg');
        capturedImage.src = imgData;
        
        // Toggle UI
        video.classList.add('hidden');
        faceGuide.classList.add('hidden');
        capturedImage.classList.remove('hidden');
        
        btnCapture.classList.add('hidden');
        btnRetake.classList.remove('hidden');
        btnAnalyze.classList.remove('hidden');
    });

    btnRetake.addEventListener('click', () => {
        video.classList.remove('hidden');
        faceGuide.classList.remove('hidden');
        capturedImage.classList.add('hidden');
        
        btnCapture.classList.remove('hidden');
        btnRetake.classList.add('hidden');
        btnAnalyze.classList.add('hidden');
    });

    // --- Step 3: Analysis Simulation ---
    btnAnalyze.addEventListener('click', () => {
        analysisOverlay.classList.remove('hidden');
        
        // Simulate AI Analysis process
        let progress = 0;
        const messages = [
            "Detecting facial landmarks...",
            "Analyzing micro-expressions...",
            "Measuring eye tension...",
            "Evaluating facial symmetry...",
            "Calculating stress index..."
        ];
        
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 10) + 5;
            if (progress >= 100) progress = 100;
            
            analysisProgress.style.width = `${progress}%`;
            
            if (progress < 20) analysisStatus.innerText = messages[0];
            else if (progress < 40) analysisStatus.innerText = messages[1];
            else if (progress < 60) analysisStatus.innerText = messages[2];
            else if (progress < 80) analysisStatus.innerText = messages[3];
            else analysisStatus.innerText = messages[4];
            
            if (progress === 100) {
                clearInterval(interval);
                setTimeout(() => {
                    // Generate random pseudo-realistic face score
                    faceAnalysisScore = Math.floor(Math.random() * 11); // 0 to 10
                    stopCamera();
                    analysisOverlay.classList.add('hidden');
                    showStep(stepQuestionnaire);
                }, 1000);
            }
        }, 300);
    });

    // --- Step 4: Questionnaire Evaluation ---
    stressForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(stressForm);
        let quizScore = 0;
        
        for (let [key, value] of formData.entries()) {
            quizScore += parseInt(value);
        }
        
        // Max quiz score = 16. Normalize to 0-10
        const normalizedQuizScore = (quizScore / 16) * 10;
        
        // Combined Score: 60% Quiz, 40% Face Analysis
        const finalScore = (normalizedQuizScore * 0.6) + (faceAnalysisScore * 0.4);
        
        displayResults(finalScore, faceAnalysisScore, normalizedQuizScore);
    });

    // --- Step 5: Results Presentation ---
    const displayResults = (score, face, quiz) => {
        showStep(stepResults);
        
        const resultIcon = document.getElementById('result-icon');
        const resultTitle = document.getElementById('result-title');
        const meterFill = document.getElementById('meter-fill');
        const resultDescription = document.getElementById('result-description');
        const faceResultText = document.getElementById('face-result-text');
        const quizResultText = document.getElementById('quiz-result-text');
        const remedyList = document.getElementById('remedy-list');
        
        // Setup values
        const percentage = Math.round((score / 10) * 100);
        setTimeout(() => {
            meterFill.style.width = `${percentage}%`;
        }, 300);
        
        // Face text
        if (face < 4) faceResultText.innerText = "Relaxed micro-expressions detected";
        else if (face < 7) faceResultText.innerText = "Mild signs of fatigue and tension";
        else faceResultText.innerText = "High tension and stress markers detected";
        
        // Quiz text
        if (quiz < 4) quizResultText.innerText = "Low stress self-assessment";
        else if (quiz < 7) quizResultText.innerText = "Moderate stress reported";
        else quizResultText.innerText = "High level of perceived stress";

        // Category logic
        let remedies = [];
        resultIcon.className = "status-icon"; // Reset
        
        if (score < 4.5) {
            // Normal
            resultIcon.innerHTML = `<i class="fa-solid fa-face-smile status-normal"></i>`;
            resultTitle.innerText = "Normal / Relaxed";
            resultTitle.className = "status-normal";
            meterFill.style.background = "linear-gradient(90deg, #81c784, #4caf50)";
            resultDescription.innerText = "Your stress levels are well within the normal range. Maintain your healthy habits!";
            
            remedies = [
                "<b>Maintain Routine:</b> Continue your current sleep and diet routine.",
                "<b>Stay Active:</b> Regular light exercises help maintain this balance.",
                "<b>Mindfulness:</b> A 5-minute daily meditation can help sustain your focus."
            ];
        } else if (score < 7.5) {
            // Moderate
            resultIcon.innerHTML = `<i class="fa-solid fa-face-meh status-moderate"></i>`;
            resultTitle.innerText = "Moderate Stress";
            resultTitle.className = "status-moderate";
            meterFill.style.background = "linear-gradient(90deg, #ffb74d, #ff9800)";
            resultDescription.innerText = "You are showing signs of moderate stress. It's time to take a small break and recalibrate.";
            
            remedies = [
                "<b>Breathing Exercises:</b> Try the 4-7-8 breathing technique twice a day.",
                "<b>Digital Detox:</b> Step away from screens for at least 30 minutes before bed.",
                "<b>Hydration & Diet:</b> Drink chamomile or green tea, and reduce caffeine intake.",
                "<b>Physical Activity:</b> A 20-minute daily walk can significantly reduce tension."
            ];
        } else {
            // High
            resultIcon.innerHTML = `<i class="fa-solid fa-face-frown status-high"></i>`;
            resultTitle.innerText = "High Stress";
            resultTitle.className = "status-high";
            meterFill.style.background = "linear-gradient(90deg, #e57373, #f44336)";
            resultDescription.innerText = "Your stress levels are significantly high. Prioritize your mental health and consider professional advice if it persists.";
            
            remedies = [
                "<b>Immediate Rest:</b> Take a complete break from your current tasks.",
                "<b>Guided Meditation:</b> Use apps or videos for 15-20 minutes of guided relaxation.",
                "<b>Sleep Priority:</b> Ensure you get 7-9 hours of uninterrupted sleep tonight.",
                "<b>Professional Help:</b> If this feeling persists, consider speaking to a counselor or therapist.",
                "<b>Dietary Changes:</b> Eat magnesium-rich foods and avoid sugar and caffeine completely."
            ];
        }
        
        // Populate remedies
        remedyList.innerHTML = '';
        remedies.forEach(rem => {
            const li = document.createElement('li');
            li.innerHTML = rem;
            remedyList.appendChild(li);
        });
    };

    btnRestart.addEventListener('click', () => {
        stressForm.reset();
        document.getElementById('meter-fill').style.width = '0%';
        analysisProgress.style.width = '0%';
        showStep(stepIntro);
    });
});
