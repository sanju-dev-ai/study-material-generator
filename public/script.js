document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('study-form');
  const fileInput = document.getElementById('referenceFile');
  const fileNameDisplay = document.getElementById('file-name');
  const generateBtn = document.getElementById('generate-btn');
  const errorBanner = document.getElementById('error-banner');
  const loadingState = document.getElementById('loading-state');
  const resultsSection = document.getElementById('results-section');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  // Update file name display
  fileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) {
      fileNameDisplay.textContent = e.target.files[0].name;
    } else {
      fileNameDisplay.textContent = 'No file selected';
    }
  });

  // Tab switching logic
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      // Add active to clicked
      btn.classList.add('active');
      document.getElementById(btn.dataset.target).classList.add('active');
    });
  });

  // Simple Markdown parser to clean up the output
  function parseMarkdown(text) {
    if (!text) return '';
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // Italics
      .replace(/^### (.*$)/gim, '<h3>$1</h3>') // h3
      .replace(/^## (.*$)/gim, '<h2>$1</h2>') // h2
      .replace(/^- (.*$)/gim, '<ul><li>$1</li></ul>') // basic list formatting
      .replace(/<\/ul>\n<ul>/gim, '\n'); // merge lists
  }

  // Handle Form Submission
  form.addEventListener('submit', async (e) => {
    e.lineDefault = e.preventDefault();
    
    errorBanner.classList.add('hidden');
    resultsSection.classList.add('hidden');
    loadingState.classList.remove('hidden');
    generateBtn.disabled = true;

    // Use FormData to handle both text and files
    const formData = new FormData(form);

    try {
      const response = await fetch('/api/generate-study-material', {
        method: 'POST',
        body: formData // No Content-Type header; browser sets it automatically for FormData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate content');
      }

      const fullText = data.result;

      // Extract sections based on the explicit markers requested in the backend prompt
      const chain1Text = extractSection(fullText, '===CHAIN_1===', '===CHAIN_2===');
      const chain2Text = extractSection(fullText, '===CHAIN_2===', '===CHAIN_3===');
      const chain3Text = extractSection(fullText, '===CHAIN_3===', '===CHAIN_4===');
      const chain4Text = extractSection(fullText, '===CHAIN_4===', null);

      document.getElementById('chain1').innerHTML = parseMarkdown(chain1Text || 'No content generated for this section.');
      document.getElementById('chain2').innerHTML = parseMarkdown(chain2Text || 'No content generated for this section.');
      document.getElementById('chain3').innerHTML = parseMarkdown(chain3Text || 'No content generated for this section.');
      document.getElementById('chain4').innerHTML = parseMarkdown(chain4Text || 'No content generated for this section.');

      resultsSection.classList.remove('hidden');
      
      // Auto-focus first tab
      tabBtns[0].click();

    } catch (error) {
      errorBanner.textContent = error.message;
      errorBanner.classList.remove('hidden');
    } finally {
      loadingState.classList.add('hidden');
      generateBtn.disabled = false;
    }
  });

  // Helper function to extract text between markers
  function extractSection(text, startMarker, endMarker) {
    const startIndex = text.indexOf(startMarker);
    if (startIndex === -1) return '';
    
    const contentStart = startIndex + startMarker.length;
    let contentEnd = text.length;
    
    if (endMarker) {
      const endIndex = text.indexOf(endMarker);
      if (endIndex !== -1) {
        contentEnd = endIndex;
      }
    }
    
    return text.substring(contentStart, contentEnd).trim();
  }
});