document.addEventListener('DOMContentLoaded', () => {
    // Initialization
    const canvasContainer = document.getElementById("canvas-container");
    const qrDataInput = document.getElementById("qr-data");
    const dotTypeSelect = document.getElementById("dot-type");
    const cornerTypeSelect = document.getElementById("corner-type");
    const cornerDotTypeSelect = document.getElementById("corner-dot-type");
    const bgColorInput = document.getElementById("bg-color");
    
    // Color & Gradient Controls
    const dotColor1 = document.getElementById("dot-color-1");
    const dotColor2 = document.getElementById("dot-color-2");
    const dotGradientToggle = document.getElementById("dot-gradient-toggle");
    const dotGradientControls = document.getElementById("dot-gradient-controls");
    const dotGradientType = document.getElementById("dot-gradient-type");
    const dotGradientRotation = document.getElementById("dot-gradient-rotation");

    const cornerColor1 = document.getElementById("corner-color-1");
    const cornerColor2 = document.getElementById("corner-color-2");
    const cornerGradientToggle = document.getElementById("corner-gradient-toggle");
    const cornerGradientControls = document.getElementById("corner-gradient-controls");
    const cornerGradientType = document.getElementById("corner-gradient-type");
    const cornerGradientRotation = document.getElementById("corner-gradient-rotation");

    // Logo Controls
    const logoUploadInput = document.getElementById("logo-upload");
    const logoScaleInput = document.getElementById("logo-scale");
    const logoMarginInput = document.getElementById("logo-margin");
    const clearLogoBtn = document.getElementById("clear-logo");
    const logoControlsGroup = document.getElementById("logo-controls-group");
    const recropLogoBtn = document.getElementById("recrop-logo");

    // Modal Elements
    const cropperModal = document.getElementById("cropper-modal");
    const cropperImage = document.getElementById("cropper-image");
    const cancelCropBtn = document.getElementById("cancel-crop");
    const confirmCropBtn = document.getElementById("confirm-crop");

    // General UI
    const downloadPngBtn = document.getElementById("download-png");
    const downloadSvgBtn = document.getElementById("download-svg");
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabContents = document.querySelectorAll(".tab-content");

    let cropper = null;
    let originalLogoSrc = "";
    let croppedLogoSrc = "";

    // QR Code Styling configuration
    const qrCode = new QRCodeStyling({
        width: 2048,
        height: 2048,
        type: "canvas",
        data: qrDataInput.value || " ",
        image: "",
        backgroundOptions: { color: bgColorInput.value },
        dotsOptions: { type: dotTypeSelect.value },
        cornersSquareOptions: { type: cornerTypeSelect.value },
        cornersDotOptions: { type: cornerDotTypeSelect.value },
        imageOptions: {
            crossOrigin: "anonymous",
            margin: parseInt(logoMarginInput.value),
            imageSize: parseFloat(logoScaleInput.value)
        }
    });

    qrCode.append(canvasContainer);

    // Helper: Radian Conversion
    const toRad = (deg) => (Math.PI * deg) / 180;

    // Update function
    const updateQR = () => {
        try {
            // Dots logic
            let dotsOptions = { type: dotTypeSelect.value };
            if (dotGradientToggle.checked) {
                dotGradientControls.style.display = "grid";
                dotsOptions.gradient = {
                    type: dotGradientType.value,
                    rotation: toRad(parseFloat(dotGradientRotation.value)),
                    colorStops: [
                        { offset: 0, color: dotColor1.value },
                        { offset: 1, color: dotColor2.value }
                    ]
                };
            } else {
                dotGradientControls.style.display = "none";
                dotsOptions.color = dotColor1.value;
            }

            // Corners logic
            let cornersSquareOptions = { type: cornerTypeSelect.value };
            if (cornerGradientToggle.checked) {
                cornerGradientControls.style.display = "grid";
                cornersSquareOptions.gradient = {
                    type: cornerGradientType.value,
                    rotation: toRad(parseFloat(cornerGradientRotation.value)),
                    colorStops: [
                        { offset: 0, color: cornerColor1.value },
                        { offset: 1, color: cornerColor2.value }
                    ]
                };
            } else {
                cornerGradientControls.style.display = "none";
                cornersSquareOptions.color = cornerColor1.value;
            }

            qrCode.update({
                data: qrDataInput.value || " ",
                backgroundOptions: { color: bgColorInput.value },
                dotsOptions: dotsOptions,
                cornersSquareOptions: cornersSquareOptions,
                cornersDotOptions: {
                    color: cornerColor1.value,
                    type: cornerDotTypeSelect.value
                },
                image: croppedLogoSrc,
                imageOptions: {
                    hideBackgroundDots: true,
                    imageSize: parseFloat(logoScaleInput.value),
                    margin: parseInt(logoMarginInput.value)
                }
            });
            
            canvasContainer.style.backgroundColor = bgColorInput.value;
        } catch (err) {
            console.error("QR Update Error:", err);
        }
    };

    // Live Event Listeners
    const inputs = [
        qrDataInput, dotTypeSelect, cornerTypeSelect, cornerDotTypeSelect,
        bgColorInput, dotColor1, dotColor2, dotGradientToggle, dotGradientType, dotGradientRotation,
        cornerColor1, cornerColor2, cornerGradientToggle, cornerGradientType, cornerGradientRotation,
        logoScaleInput, logoMarginInput
    ];

    inputs.forEach(el => {
        el.addEventListener("input", updateQR);
    });

    // Tab Switching
    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));
            btn.classList.add("active");
            const target = document.getElementById(`tab-${btn.dataset.tab}`);
            if (target) target.classList.add("active");
        });
    });

    // Logo Logic
    const openCropper = (src) => {
        cropperImage.src = src;
        cropperModal.classList.add("active");
        if (cropper) cropper.destroy();
        cropper = new Cropper(cropperImage, {
            aspectRatio: 1,
            viewMode: 1,
            guides: true,
            background: false,
            autoCropArea: 0.8,
            responsive: true
        });
    };

    logoUploadInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                originalLogoSrc = event.target.result;
                openCropper(originalLogoSrc);
            };
            reader.readAsDataURL(file);
        }
    });

    cancelCropBtn.addEventListener("click", () => {
        cropperModal.classList.remove("active");
        logoUploadInput.value = "";
    });

    confirmCropBtn.addEventListener("click", () => {
        const canvas = cropper.getCroppedCanvas({ 
            width: 2048, 
            height: 2048,
            imageSmoothingEnabled: true,
            imageSmoothingQuality: 'high'
        });
        croppedLogoSrc = canvas.toDataURL('image/png', 1.0);
        cropperModal.classList.remove("active");
        logoControlsGroup.style.display = "block";
        updateQR();
    });

    recropLogoBtn.addEventListener("click", () => {
        if (originalLogoSrc) openCropper(originalLogoSrc);
    });

    clearLogoBtn.addEventListener("click", () => {
        logoUploadInput.value = "";
        croppedLogoSrc = "";
        originalLogoSrc = "";
        logoControlsGroup.style.display = "none";
        updateQR();
    });

    // Export Logic
    downloadPngBtn.addEventListener("click", () => {
        qrCode.download({ name: "stellar-qr", extension: "png" });
    });
    downloadSvgBtn.addEventListener("click", () => {
        qrCode.download({ name: "stellar-qr", extension: "svg" });
    });

    // Initial setup
    updateQR();
});
