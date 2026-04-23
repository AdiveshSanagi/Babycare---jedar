const API_BASE = 'http://localhost/converted_app/backend/api.php';

let currentUser = null;
let token = localStorage.getItem('token');

function toast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
}

function escapeHtml(value) {
    return String(value || '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function authHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    return headers;
}

async function api(action, method = 'GET', body = null, withAuth = false) {
    const response = await fetch(`${API_BASE}?action=${encodeURIComponent(action)}`, {
        method,
        headers: withAuth ? authHeaders() : { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : null
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Request failed');
    }
    return data;
}

async function apiGetWithQuery(action, query = {}, withAuth = false) {
    const qs = new URLSearchParams({ action, ...query }).toString();
    const response = await fetch(`${API_BASE}?${qs}`, {
        method: 'GET',
        headers: withAuth ? authHeaders() : { 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Request failed');
    }
    return data;
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach((page) => {
        page.style.display = 'none';
    });
    document.getElementById(pageId).style.display = 'block';

    if (pageId === 'dashboard') {
        loadDashboard();
    }
    if (pageId === 'courses') {
        loadCourses();
    }
    if (pageId === 'community') {
        loadPosts();
    }
    if (pageId === 'bookmarks') {
        loadBookmarks();
    }
    if (pageId === 'notifications') {
        loadNotifications();
    }
}

function setPaymentStatus(message, kind = 'normal') {
    const box = document.getElementById('paymentStatusBox');
    if (!box) {
        return;
    }
    box.classList.remove('success', 'error');
    if (kind === 'success') {
        box.classList.add('success');
    }
    if (kind === 'error') {
        box.classList.add('error');
    }
    box.innerHTML = `<p>${escapeHtml(message)}</p>`;
}

function updateNav() {
    const loggedIn = !!currentUser;
    document.getElementById('dashboardBtn').style.display = loggedIn ? 'inline-block' : 'none';
    document.getElementById('logoutBtn').style.display = loggedIn ? 'inline-block' : 'none';
    document.getElementById('bookmarksBtn').style.display = loggedIn ? 'inline-block' : 'none';
    document.getElementById('notificationsBtn').style.display = loggedIn ? 'inline-block' : 'none';
}

document.getElementById('registerForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
        await api('register', 'POST', {
            name: document.getElementById('regName').value,
            email: document.getElementById('regEmail').value,
            password: document.getElementById('regPassword').value
        });
        toast('Registration successful, please log in');
        showPage('login');
    } catch (error) {
        toast(error.message);
    }
});

document.getElementById('loginForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
        const data = await api('login', 'POST', {
            email: document.getElementById('loginEmail').value,
            password: document.getElementById('loginPassword').value
        });
        token = data.token;
        currentUser = data.user;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(currentUser));
        updateNav();
        toast('Logged in');
        showPage('dashboard');
    } catch (error) {
        toast(error.message);
    }
});

document.getElementById('profileForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!token) {
        toast('Please log in first');
        return;
    }
    try {
        await api('update_profile', 'PUT', {
            pregnancy_week: document.getElementById('pregnancyWeek').value || null,
            due_date: document.getElementById('dueDate').value || null
        }, true);
        toast('Profile updated');
        loadDashboard();
    } catch (error) {
        toast(error.message);
    }
});

document.getElementById('postForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!token) {
        toast('Please log in to post');
        return;
    }
    try {
        await api('community_posts', 'POST', {
            title: document.getElementById('postTitle').value,
            content: document.getElementById('postContent').value,
            category: document.getElementById('postCategory').value || 'General'
        }, true);
        document.getElementById('postForm').reset();
        toast('Post published');
        loadPosts();
    } catch (error) {
        toast(error.message);
    }
});

document.getElementById('newsletterForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
        await api('newsletter_subscribe', 'POST', {
            email: document.getElementById('newsletterEmail').value
        });
        document.getElementById('newsletterForm').reset();
        toast('Subscribed to newsletter');
    } catch (error) {
        toast(error.message);
    }
});

document.getElementById('markReadBtn').addEventListener('click', async () => {
    if (!token) {
        toast('Please log in first');
        return;
    }
    try {
        await api('notifications', 'PUT', {}, true);
        toast('Notifications marked as read');
        loadNotifications();
    } catch (error) {
        toast(error.message);
    }
});

async function loadDashboard() {
    if (!token) {
        return;
    }
    try {
        const [user, stats] = await Promise.all([
            api('me', 'GET', null, true),
            api('dashboard_stats', 'GET', null, true)
        ]);
        currentUser = { ...currentUser, ...user };
        localStorage.setItem('user', JSON.stringify(currentUser));

        document.getElementById('userInfo').innerHTML = `
            <h3>Welcome, ${escapeHtml(user.name)}!</h3>
            <p>Email: ${escapeHtml(user.email)}</p>
            <p>Pregnancy Week: ${escapeHtml(user.pregnancy_week || 0)}</p>
            <p>Due Date: ${escapeHtml(user.due_date || 'Not set')}</p>
        `;

        document.getElementById('dashboardStats').innerHTML = `
            <h4>Progress Stats</h4>
            <p>Total enrollments: ${escapeHtml(stats.total_enrollments)}</p>
            <p>Completed courses: ${escapeHtml(stats.completed_courses)}</p>
        `;
    } catch (error) {
        toast(error.message);
    }
}

async function loadCourses() {
    try {
        const courses = await api('courses');
        const list = document.getElementById('coursesList');
        list.innerHTML = courses.map((course) => `
            <article class="course">
                <h3>${escapeHtml(course.title)}</h3>
                <p>${escapeHtml(course.description)}</p>
                <p>Duration: ${escapeHtml(course.duration)}</p>
                <p>Price: $${escapeHtml(course.price)}</p>
                <p>Rating: ${escapeHtml(course.rating || 0)} (${escapeHtml(course.reviews_count || 0)} reviews)</p>
                ${token ? `
                <div class="actions">
                    <button onclick="enroll('${escapeHtml(course.course_id)}')">Enroll</button>
                    <button onclick="bookmarkCourse('${escapeHtml(course.course_id)}','${escapeHtml(course.title)}')">Bookmark</button>
                    <button onclick="completeCourse('${escapeHtml(course.course_id)}')">Mark Complete</button>
                    <button onclick="showReviewPrompt('${escapeHtml(course.course_id)}')">Add Review</button>
                    <button onclick="startCheckout('${escapeHtml(course.course_id)}')">Pay</button>
                    <button onclick="downloadCertificate('${escapeHtml(course.course_id)}')">Certificate PDF</button>
                </div>` : ''}
                <div class="actions">
                    <button onclick="viewReviews('${escapeHtml(course.course_id)}')">View Reviews</button>
                </div>
                <div id="reviews-${escapeHtml(course.course_id)}" class="detail-list"></div>
            </article>
        `).join('');
    } catch (error) {
        toast(error.message);
    }
}

async function enroll(courseId) {
    try {
        await api('enroll_course', 'POST', { course_id: courseId }, true);
        toast('Enrolled successfully');
        loadDashboard();
    } catch (error) {
        toast(error.message);
    }
}

async function bookmarkCourse(courseId, title) {
    try {
        await api('bookmarks', 'POST', {
            content_type: 'course',
            content_id: courseId,
            title
        }, true);
        toast('Bookmarked');
    } catch (error) {
        toast(error.message);
    }
}

async function loadPosts() {
    try {
        const posts = await api('community_posts');
        const list = document.getElementById('postsList');
        list.innerHTML = posts.map((post) => `
            <article class="course">
                <h3>${escapeHtml(post.title)}</h3>
                <p><strong>${escapeHtml(post.user_name)}</strong> in ${escapeHtml(post.category)}</p>
                <p>${escapeHtml(post.content)}</p>
                <p>Replies: ${escapeHtml(post.replies_count || 0)}</p>
                <div class="actions">
                    <button onclick="viewReplies('${escapeHtml(post.post_id)}')">View Replies</button>
                    ${token ? `<button onclick="replyPrompt('${escapeHtml(post.post_id)}')">Reply</button>` : ''}
                </div>
                <div id="replies-${escapeHtml(post.post_id)}" class="detail-list"></div>
            </article>
        `).join('') || '<p>No posts yet.</p>';
    } catch (error) {
        toast(error.message);
    }
}

async function loadBookmarks() {
    if (!token) {
        return;
    }
    try {
        const bookmarks = await api('bookmarks', 'GET', null, true);
        const list = document.getElementById('bookmarksList');
        list.innerHTML = bookmarks.map((item) => `
            <article class="course">
                <h3>${escapeHtml(item.title)}</h3>
                <p>Type: ${escapeHtml(item.content_type)}</p>
                <button onclick="removeBookmark('${escapeHtml(item.content_type)}','${escapeHtml(item.content_id)}')">Remove</button>
            </article>
        `).join('') || '<p>No bookmarks yet.</p>';
    } catch (error) {
        toast(error.message);
    }
}

async function removeBookmark(contentType, contentId) {
    try {
        await api('bookmarks', 'DELETE', { content_type: contentType, content_id: contentId }, true);
        toast('Bookmark removed');
        loadBookmarks();
    } catch (error) {
        toast(error.message);
    }
}

async function loadNotifications() {
    if (!token) {
        return;
    }
    try {
        const notifications = await api('notifications', 'GET', null, true);
        const list = document.getElementById('notificationsList');
        list.innerHTML = notifications.map((item) => `
            <article class="course">
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.message)}</p>
                <p>Status: ${item.read == 1 ? 'Read' : 'Unread'}</p>
            </article>
        `).join('') || '<p>No notifications yet.</p>';
    } catch (error) {
        toast(error.message);
    }
}

function logout() {
    currentUser = null;
    token = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateNav();
    toast('Logged out');
    showPage('home');
}

async function completeCourse(courseId) {
    try {
        await api('complete_course', 'PUT', { course_id: courseId }, true);
        toast('Course marked complete');
        loadCourses();
    } catch (error) {
        toast(error.message);
    }
}

async function showReviewPrompt(courseId) {
    const ratingText = window.prompt('Enter rating (1-5):');
    const comment = window.prompt('Write your review comment:');
    if (!ratingText || !comment) {
        return;
    }
    const rating = Number(ratingText);
    try {
        await api('course_reviews', 'POST', { course_id: courseId, rating, comment }, true);
        toast('Review submitted');
        loadCourses();
    } catch (error) {
        toast(error.message);
    }
}

async function viewReviews(courseId) {
    try {
        const reviews = await apiGetWithQuery('course_reviews', { course_id: courseId }, false);
        const container = document.getElementById(`reviews-${courseId}`);
        if (!container) {
            return;
        }
        if (!reviews.length) {
            container.innerHTML = '<p class="muted">No reviews yet.</p>';
            return;
        }
        container.innerHTML = reviews.slice(0, 8).map((r) => `
            <div class="reply-item">
                <strong>${escapeHtml(r.user_name)}</strong> rated ${escapeHtml(r.rating)}/5
                <p>${escapeHtml(r.comment)}</p>
            </div>
        `).join('');
    } catch (error) {
        toast(error.message);
    }
}

async function replyPrompt(postId) {
    const content = window.prompt('Write your reply:');
    if (!content) {
        return;
    }
    try {
        await api('community_replies', 'POST', { post_id: postId, content }, true);
        toast('Reply added');
        loadPosts();
    } catch (error) {
        toast(error.message);
    }
}

async function viewReplies(postId) {
    try {
        const replies = await apiGetWithQuery('community_replies', { post_id: postId }, false);
        const container = document.getElementById(`replies-${postId}`);
        if (!container) {
            return;
        }
        if (!replies.length) {
            container.innerHTML = '<p class="muted">No replies yet.</p>';
            return;
        }
        container.innerHTML = renderReplyTree(replies);
    } catch (error) {
        toast(error.message);
    }
}

function renderReplyTree(replies) {
    const byParent = new Map();
    replies.forEach((reply) => {
        const key = reply.parent_reply_id || 'root';
        if (!byParent.has(key)) {
            byParent.set(key, []);
        }
        byParent.get(key).push(reply);
    });

    const renderNode = (parentId, depth) => {
        const children = byParent.get(parentId) || [];
        return children.map((reply) => `
            <div class="reply-item ${depth > 0 ? 'nested' : ''}" style="margin-left:${depth * 16}px">
                <strong>${escapeHtml(reply.user_name)}</strong>
                <p>${escapeHtml(reply.content)}</p>
                ${token ? `<button onclick="replyToReply('${escapeHtml(reply.post_id)}','${escapeHtml(reply.reply_id)}')">Reply</button>` : ''}
                ${renderNode(reply.reply_id, depth + 1)}
            </div>
        `).join('');
    };

    return renderNode('root', 0);
}

async function replyToReply(postId, parentReplyId) {
    const content = window.prompt('Write your nested reply:');
    if (!content) {
        return;
    }
    try {
        await api('community_replies', 'POST', { post_id: postId, content, parent_reply_id: parentReplyId }, true);
        toast('Nested reply added');
        viewReplies(postId);
    } catch (error) {
        toast(error.message);
    }
}

async function startCheckout(courseId) {
    try {
        const checkout = await api('create_checkout', 'POST', {
            course_id: courseId,
            origin_url: window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '')
        }, true);
        toast(`Session created: ${checkout.session_id}`);
        if (checkout.gateway === 'stripe' && checkout.payment_url) {
            window.location.href = checkout.payment_url;
            return;
        }
        const shouldFinalize = window.confirm('Demo checkout created. Mark payment as completed now?');
        if (shouldFinalize) {
            const payment = await apiGetWithQuery('payment_status', { session_id: checkout.session_id }, true);
            toast(`Payment ${payment.payment_status}`);
            loadDashboard();
            loadCourses();
        }
    } catch (error) {
        toast(error.message);
    }
}

async function processPaymentReturn() {
    const hash = window.location.hash.replace('#', '');
    const url = new URL(window.location.href);
    const sessionId = url.searchParams.get('session_id');

    if (hash !== 'payment-success') {
        return false;
    }

    showPage('payment-success');

    if (!token) {
        setPaymentStatus('Please log in to verify your payment status.', 'error');
        return true;
    }

    if (!sessionId) {
        setPaymentStatus('Missing payment session id. Please contact support.', 'error');
        return true;
    }

    setPaymentStatus('Verifying payment with server...');
    try {
        const payment = await apiGetWithQuery('payment_status', { session_id: sessionId }, true);
        if (payment.payment_status === 'paid') {
            setPaymentStatus('Payment successful. Course enrollment is now active.', 'success');
            toast('Payment verified');
            loadDashboard();
            loadCourses();
        } else {
            setPaymentStatus(`Payment status: ${payment.payment_status}. You can refresh later.`, 'normal');
        }
    } catch (error) {
        setPaymentStatus(`Payment verification failed: ${error.message}`, 'error');
    }

    url.searchParams.delete('session_id');
    history.replaceState({}, '', `${url.pathname}${url.search || ''}#payment-success`);
    return true;
}

function downloadCertificate(courseId) {
    if (!token) {
        toast('Please log in first');
        return;
    }
    const url = `${API_BASE}?action=certificate&course_id=${encodeURIComponent(courseId)}&mode=pdf`;
    fetch(url, { headers: authHeaders() })
        .then(async (response) => {
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to download certificate');
            }
            return response.blob();
        })
        .then((blob) => {
            const fileUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = fileUrl;
            a.download = `certificate_${courseId}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(fileUrl);
        })
        .catch((error) => toast(error.message));
}

window.showPage = showPage;
window.logout = logout;
window.enroll = enroll;
window.bookmarkCourse = bookmarkCourse;
window.removeBookmark = removeBookmark;
window.completeCourse = completeCourse;
window.showReviewPrompt = showReviewPrompt;
window.viewReviews = viewReviews;
window.replyPrompt = replyPrompt;
window.viewReplies = viewReplies;
window.replyToReply = replyToReply;
window.startCheckout = startCheckout;
window.downloadCertificate = downloadCertificate;

async function initApp() {
    if (token) {
        try {
            currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        } catch (_) {
            currentUser = null;
        }
        updateNav();
        const handledPayment = await processPaymentReturn();
        if (!handledPayment) {
            showPage('dashboard');
        }
    } else {
        const handledPayment = await processPaymentReturn();
        if (!handledPayment) {
            showPage('home');
        }
    }
}

initApp();