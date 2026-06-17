document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const refreshText = document.getElementById('refresh-text');
    const refreshSpinner = document.getElementById('refresh-spinner');
    const notesContainer = document.getElementById('notes-container');
    const loadingState = document.getElementById('loading-state');
    const errorMessage = document.getElementById('error-message');

    const fetchNotes = async () => {
        // UI Loading state
        setLoading(true);

        try {
            const response = await fetch('/api/notes');
            const data = await response.json();

            if (data.success) {
                renderNotes(data.data);
                errorMessage.style.display = 'none';
            } else {
                showError('Failed to parse the release notes feed.');
            }
        } catch (error) {
            console.error('Error fetching notes:', error);
            showError('Network error while fetching release notes.');
        } finally {
            setLoading(false);
        }
    };

    const setLoading = (isLoading) => {
        if (isLoading) {
            refreshBtn.disabled = true;
            refreshText.textContent = 'Refreshing...';
            refreshSpinner.style.display = 'block';
            notesContainer.innerHTML = '';
            loadingState.style.display = 'flex';
            errorMessage.style.display = 'none';
        } else {
            refreshBtn.disabled = false;
            refreshText.textContent = 'Refresh Feed';
            refreshSpinner.style.display = 'none';
            loadingState.style.display = 'none';
        }
    };

    const showError = (msg) => {
        errorMessage.textContent = msg;
        errorMessage.style.display = 'block';
        notesContainer.innerHTML = '';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const stripHtml = (html) => {
        const tmp = document.createElement("DIV");
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || "";
    };

    const renderNotes = (notes) => {
        notesContainer.innerHTML = '';
        
        if (notes.length === 0) {
            notesContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No release notes found.</p>';
            return;
        }

        notes.forEach(note => {
            const card = document.createElement('div');
            card.className = 'note-card';

            const title = note.title !== "No Title" ? note.title : 'BigQuery Update';
            const date = formatDate(note.published);
            
            // Clean text for twitter
            const cleanText = stripHtml(note.content).substring(0, 150) + '...';
            const tweetText = encodeURIComponent(`Google BigQuery Update: ${title}\n\n${cleanText}\n\nRead more: ${note.link}`);
            const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;

            card.innerHTML = `
                <div class="note-header">
                    <h2 class="note-title">${title}</h2>
                    <span class="note-date">${date}</span>
                </div>
                <div class="note-content">
                    ${note.content}
                </div>
                <div class="note-actions">
                    <a href="${tweetUrl}" target="_blank" rel="noopener noreferrer" class="tweet-btn">
                        <svg viewBox="0 0 24 24">
                            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                        </svg>
                        Tweet this Update
                    </a>
                </div>
            `;
            
            notesContainer.appendChild(card);
        });
    };

    // Initial fetch
    fetchNotes();

    // Setup listener
    refreshBtn.addEventListener('click', fetchNotes);
});
