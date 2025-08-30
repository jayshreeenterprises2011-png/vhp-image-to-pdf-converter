const fileInput = document.getElementById('file-input');
const uploadArea = document.getElementById('upload-area');
const preview = document.getElementById('preview');
const convertBtn = document.getElementById('convert-btn');

let images = [];

// Drag and Drop
uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
  handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', () => {
  handleFiles(fileInput.files);
});

function handleFiles(files) {
  for (const file of files) {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        images.push(e.target.result);
        showPreview();
      };
      reader.readAsDataURL(file);
    }
  }
}

function showPreview() {
  preview.innerHTML = '';
  images.forEach((src) => {
    const img = document.createElement('img');
    img.src = src;
    preview.appendChild(img);
  });
}

convertBtn.addEventListener('click', async () => {
  const { jsPDF } = window.jspdf;

  const pageSize = document.getElementById('page-size').value;
  const orientation = document.getElementById('orientation').value;
  const addBorder = document.getElementById('add-border').checked;

  const pdf = new jsPDF({ orientation: orientation, unit: 'mm', format: pageSize });

  for (let i = 0; i < images.length; i++) {
    const img = new Image();
    img.src = images[i];

    await new Promise((resolve) => {
      img.onload = () => {
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        let imgWidth = img.width;
        let imgHeight = img.height;

        // Scale image to fit page
        const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);
        imgWidth *= ratio;
        imgHeight *= ratio;

        const x = (pageWidth - imgWidth) / 2;
        const y = (pageHeight - imgHeight) / 2;

        if (i > 0) pdf.addPage();

        if (addBorder) {
          pdf.setDrawColor(0);
          pdf.setLineWidth(0.5);
          pdf.rect(x - 2, y - 2, imgWidth + 4, imgHeight + 4);
        }

        pdf.addImage(images[i], 'JPEG', x, y, imgWidth, imgHeight);
        resolve();
      };
    });
  }

  pdf.save('converted.pdf');
});
