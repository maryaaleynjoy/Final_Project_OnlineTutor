// Online Tutor Management System - Main JavaScript File

// Initialize Angular module when available
if (window.angular && !window.skooliApp) {
    window.skooliApp = window.angular.module('skooliApp', []);
}

// Initialize localStorage if needed
function initializeStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('appointments')) {
        localStorage.setItem('appointments', JSON.stringify([]));
    }
    if (!localStorage.getItem('currentUser')) {
        localStorage.setItem('currentUser', JSON.stringify(null));
    }
}

// Initialize on load
initializeStorage();

// Generate unique ID
function generateID() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// User Registration
function registerUser(userData) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if email already exists
    if (users.some(u => u.email === userData.email)) {
        return { success: false, message: 'Email already registered. Please login instead.' };
    }
    
    const newUser = {
        id: generateID(),
        ...userData,
        created_at: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    return { success: true, message: 'Registration successful!' };
}

// User Login
function loginUser(email, password) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Remove password from stored user object
        const { password: _, ...userWithoutPassword } = user;
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        return { success: true, user: userWithoutPassword };
    } else {
        return { success: false, message: 'Invalid Credentials' };
    }
}

// Get Current User
function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// Logout
function logout() {
    localStorage.setItem('currentUser', JSON.stringify(null));
    window.location.href = 'index.html';
}

// Get All Tutors
function getAllTutors() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.filter(u => u.role === 'Tutor');
}

// Get User by ID
function getUserById(userId) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    return users.find(u => u.id === userId);
}

// Generate Google Meet Link
function generateGoogleMeetLink(appointmentId) {
    // Generate a unique meeting code based on appointment ID
    const meetingCode = appointmentId.substring(0, 12).toUpperCase().replace(/[^A-Z0-9]/g, '');
    // In a real app, this would integrate with Google Meet API or Zoom API
    // For demo purposes, we'll create a link format that looks like Google Meet
    return `https://meet.google.com/${meetingCode}`;
}

// Book Appointment
function bookAppointment(tutorId, preferredDate, preferredTime) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Student') {
        return { success: false, message: 'You must be logged in as a student to book appointments.' };
    }
    
    const tutor = getUserById(tutorId);
    if (!tutor) {
        return { success: false, message: 'Tutor not found.' };
    }
    
    // Check tutor availability
    if (!tutor.available_schedule) {
        return { success: false, message: 'Tutor Not Available at Selected Time' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    
    // Check if there's already an appointment at this time with this tutor
    const conflictingAppointment = appointments.find(apt => 
        apt.tutor_id === tutorId && 
        apt.date === preferredDate && 
        apt.time === preferredTime &&
        (apt.status === 'Confirmed' || apt.status === 'Pending')
    );
    
    if (conflictingAppointment) {
        return { success: false, message: 'Tutor Not Available at Selected Time' };
    }
    
    // Get tutor rate for the appointment
    const tutorRate = parseFloat(tutor.tutoring_rate) || 0;
    
    const appointmentId = generateID();
    const appointment = {
        id: appointmentId,
        student_id: currentUser.id,
        tutor_id: tutorId,
        date: preferredDate,
        time: preferredTime,
        status: 'Pending',
        paymentStatus: 'Unpaid',
        sessionStatus: 'Not Started',
        amount: tutorRate, // Store the payment amount
        meetLink: null, // Will be generated when session starts
        created_at: new Date().toISOString()
    };
    
    appointments.push(appointment);
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    return { success: true, message: 'Appointment request sent. Waiting for tutor confirmation.' };
}

// Get Student Appointments
function getStudentAppointments() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Student') {
        return [];
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    return appointments.filter(apt => apt.student_id === currentUser.id);
}

// Get Tutor Requests (Pending)
function getTutorRequests() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return [];
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    return appointments.filter(apt => 
        apt.tutor_id === currentUser.id && 
        apt.status === 'Pending'
    );
}

// Confirm Appointment (Tutor accepts or rejects)
function confirmAppointment(appointmentId, action) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment || appointment.tutor_id !== currentUser.id) {
        return { success: false, message: 'Appointment not found or unauthorized' };
    }
    
    if (action === 'Accept') {
        appointment.status = 'Confirmed';
        appointment.updated_at = new Date().toISOString();
        localStorage.setItem('appointments', JSON.stringify(appointments));
        return { success: true, message: 'You confirmed the appointment.' };
    } else if (action === 'Reject') {
        appointment.status = 'Rejected';
        appointment.updated_at = new Date().toISOString();
        localStorage.setItem('appointments', JSON.stringify(appointments));
        return { success: true, message: 'You rejected the appointment.' };
    }
    
    return { success: false, message: 'Invalid action' };
}

// Tutor Respond to Request (alias for backward compatibility)
function tutorRespondToRequest(appointmentId, action) {
    const actionMap = { 'Accepted': 'Accept', 'Rejected': 'Reject' };
    return confirmAppointment(appointmentId, actionMap[action] || action);
}

// Pay for Appointment
function payForAppointment(appointmentId, paymentMethod) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Student') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment || appointment.student_id !== currentUser.id) {
        return { success: false, message: 'Appointment not found or unauthorized' };
    }
    
    // Payment can be done after session completion
    if (appointment.sessionStatus !== 'Completed') {
        return { success: false, message: 'You can only pay after the session is completed.' };
    }
    
    // Simulate payment processing
    // In a real app, this would integrate with a payment gateway
    const paymentSuccess = true; // Simulated - always succeeds for demo
    
    if (paymentSuccess) {
        appointment.paymentStatus = 'Paid';
        appointment.paymentMethod = paymentMethod;
        appointment.paymentDate = new Date().toISOString();
        
        // Add payment to tutor earnings
        const tutor = getUserById(appointment.tutor_id);
        if (tutor) {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const userIndex = users.findIndex(u => u.id === tutor.id);
            if (userIndex !== -1) {
                const tutorRate = parseFloat(appointment.amount) || parseFloat(tutor.tutoring_rate) || 0;
                users[userIndex].totalEarnings = (parseFloat(users[userIndex].totalEarnings) || 0) + tutorRate;
                localStorage.setItem('users', JSON.stringify(users));
            }
        }
        
        localStorage.setItem('appointments', JSON.stringify(appointments));
        return { success: true, message: 'Payment successful.' };
    } else {
        return { success: false, message: 'Payment failed.' };
    }
}

// Cancel Appointment
function cancelAppointment(appointmentId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment) {
        return { success: false, message: 'Appointment not found' };
    }
    
    // Check if user has permission (student can cancel their own, tutor can cancel their own)
    if (currentUser.role === 'Student' && appointment.student_id !== currentUser.id) {
        return { success: false, message: 'Unauthorized' };
    }
    
    if (currentUser.role === 'Tutor' && appointment.tutor_id !== currentUser.id) {
        return { success: false, message: 'Unauthorized' };
    }
    
    // Don't allow cancellation if session is in progress
    if (appointment.sessionStatus === 'In Progress') {
        return { success: false, message: 'Cannot cancel appointment while session is in progress. Please end the session first.' };
    }
    
    // Don't allow cancellation if already completed and paid
    if (appointment.sessionStatus === 'Completed' && appointment.paymentStatus === 'Paid') {
        return { success: false, message: 'Cannot cancel appointment. Session is already completed and paid.' };
    }
    
    // Mark as cancelled
    appointment.status = 'Cancelled';
    appointment.cancelledBy = currentUser.id;
    appointment.cancelledAt = new Date().toISOString();
    appointment.updated_at = new Date().toISOString();
    
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    // Notify the other party
    if (currentUser.role === 'Student') {
        const tutor = getUserById(appointment.tutor_id);
        if (tutor) {
            createNotification(appointment.tutor_id, {
                type: 'appointment_cancelled',
                message: `Appointment with ${currentUser.full_name} has been cancelled.`,
                appointmentId: appointmentId,
                timestamp: new Date().toISOString()
            });
        }
    } else if (currentUser.role === 'Tutor') {
        const student = getUserById(appointment.student_id);
        if (student) {
            createNotification(appointment.student_id, {
                type: 'appointment_cancelled',
                message: `Your appointment with ${currentUser.full_name} has been cancelled.`,
                appointmentId: appointmentId,
                timestamp: new Date().toISOString()
            });
        }
    }
    
    return { success: true, message: 'Appointment cancelled successfully.' };
}

// Cancel Session (if in progress) - Can be done by both Student and Tutor
function cancelSession(appointmentId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment) {
        return { success: false, message: 'Appointment not found' };
    }
    
    // Check authorization - student can cancel their own sessions, tutor can cancel their own sessions
    if (currentUser.role === 'Student' && appointment.student_id !== currentUser.id) {
        return { success: false, message: 'Unauthorized. You can only cancel your own sessions.' };
    }
    
    if (currentUser.role === 'Tutor' && appointment.tutor_id !== currentUser.id) {
        return { success: false, message: 'Unauthorized. You can only cancel your own sessions.' };
    }
    
    if (appointment.sessionStatus !== 'In Progress') {
        return { success: false, message: 'Session is not currently in progress.' };
    }
    
    // Cancel the session
    appointment.sessionStatus = 'Cancelled';
    appointment.sessionEndTime = new Date().toISOString();
    appointment.cancelledBy = currentUser.id;
    appointment.cancelledAt = new Date().toISOString();
    appointment.status = 'Cancelled';
    
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    // Notify the other party
    if (currentUser.role === 'Student') {
        // Student cancelled - notify tutor
        const tutor = getUserById(appointment.tutor_id);
        if (tutor) {
            createNotification(appointment.tutor_id, {
                type: 'session_cancelled',
                message: `Session with ${currentUser.full_name} has been cancelled by the student.`,
                appointmentId: appointmentId,
                timestamp: new Date().toISOString()
            });
        }
        return { success: true, message: 'Session cancelled successfully. Tutor has been notified.' };
    } else if (currentUser.role === 'Tutor') {
        // Tutor cancelled - notify student
        const student = getUserById(appointment.student_id);
        if (student) {
            createNotification(appointment.student_id, {
                type: 'session_cancelled',
                message: `Your session with ${currentUser.full_name} has been cancelled.`,
                appointmentId: appointmentId,
                timestamp: new Date().toISOString()
            });
        }
        return { success: true, message: 'Session cancelled successfully. Student has been notified.' };
    }
    
    return { success: false, message: 'Unauthorized' };
}

// Delete Appointment
function deleteAppointment(appointmentId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment) {
        return { success: false, message: 'Appointment not found' };
    }
    
    // Check if user has permission (student can delete their own, tutor can delete their own)
    if (currentUser.role === 'Student' && appointment.student_id !== currentUser.id) {
        return { success: false, message: 'Unauthorized' };
    }
    
    if (currentUser.role === 'Tutor' && appointment.tutor_id !== currentUser.id) {
        return { success: false, message: 'Unauthorized' };
    }
    
    // Don't allow deletion if session is in progress
    if (appointment.sessionStatus === 'In Progress') {
        return { success: false, message: 'Cannot delete appointment while session is in progress.' };
    }
    
    // Remove appointment
    const filteredAppointments = appointments.filter(apt => apt.id !== appointmentId);
    localStorage.setItem('appointments', JSON.stringify(filteredAppointments));
    
    return { success: true, message: 'Appointment deleted successfully.' };
}

// Edit Appointment
function editAppointment(appointmentId, newDate, newTime) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Student') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment || appointment.student_id !== currentUser.id) {
        return { success: false, message: 'Appointment not found or unauthorized' };
    }
    
    // Can only edit if status is Pending or Confirmed (not started)
    if (appointment.sessionStatus === 'In Progress' || appointment.sessionStatus === 'Completed') {
        return { success: false, message: 'Cannot edit appointment. Session has already started or completed.' };
    }
    
    // Check for conflicts with other appointments
    const conflictingAppointment = appointments.find(apt => 
        apt.id !== appointmentId &&
        apt.tutor_id === appointment.tutor_id && 
        apt.date === newDate && 
        apt.time === newTime &&
        (apt.status === 'Confirmed' || apt.status === 'Pending')
    );
    
    if (conflictingAppointment) {
        return { success: false, message: 'Tutor is not available at the selected time.' };
    }
    
    appointment.date = newDate;
    appointment.time = newTime;
    appointment.status = 'Pending'; // Reset to pending for tutor confirmation
    appointment.updated_at = new Date().toISOString();
    
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    return { success: true, message: 'Appointment updated. Waiting for tutor confirmation.' };
}

// Notification System
function createNotification(userId, notification) {
    let notifications = JSON.parse(localStorage.getItem('notifications') || '{}');
    if (!notifications[userId]) {
        notifications[userId] = [];
    }
    notifications[userId].push({
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        ...notification,
        read: false
    });
    localStorage.setItem('notifications', JSON.stringify(notifications));
}

function getNotifications(userId) {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '{}');
    return notifications[userId] || [];
}

function markNotificationAsRead(userId, notificationId) {
    let notifications = JSON.parse(localStorage.getItem('notifications') || '{}');
    if (notifications[userId]) {
        const notification = notifications[userId].find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            localStorage.setItem('notifications', JSON.stringify(notifications));
        }
    }
}

// Start Session (Tutor starts the session)
function startSession(appointmentId) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment || appointment.tutor_id !== currentUser.id) {
        return { success: false, message: 'Appointment not found or unauthorized' };
    }
    
    if (appointment.status !== 'Confirmed') {
        return { success: false, message: 'Appointment is not confirmed.' };
    }
    
    // Generate Google Meet link if not already generated
    if (!appointment.meetLink) {
        appointment.meetLink = generateGoogleMeetLink(appointmentId);
    }
    
    appointment.sessionStatus = 'In Progress';
    appointment.sessionStartTime = new Date().toISOString();
    appointment.studentNotified = true; // Mark that student has been notified
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    // Create notification for student
    createNotification(appointment.student_id, {
        type: 'session_started',
        message: `Your tutoring session with ${currentUser.full_name} has started! Join the session: ${appointment.meetLink}`,
        appointmentId: appointmentId,
        meetLink: appointment.meetLink,
        timestamp: new Date().toISOString()
    });
    
    return { success: true, message: 'Session started. Student has been notified.', meetLink: appointment.meetLink };
}

// End Session (Tutor ends the session)
function endSession(appointmentId) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment || appointment.tutor_id !== currentUser.id) {
        return { success: false, message: 'Appointment not found or unauthorized' };
    }
    
    if (appointment.sessionStatus !== 'In Progress') {
        return { success: false, message: 'Session is not currently running.' };
    }
    
    appointment.sessionStatus = 'Completed';
    appointment.sessionEndTime = new Date().toISOString();
    // Payment will be done after session completion, so set as Unpaid
    if (!appointment.paymentStatus || appointment.paymentStatus === 'Paid') {
        appointment.paymentStatus = 'Unpaid'; // Set to unpaid so student can pay after session
    }
    
    localStorage.setItem('appointments', JSON.stringify(appointments));
    
    // Create notification for student to pay
    createNotification(appointment.student_id, {
        type: 'payment_required',
        message: `Your session with ${currentUser.full_name} has ended. Please complete payment.`,
        appointmentId: appointmentId,
        timestamp: new Date().toISOString()
    });
    
    return { success: true, message: 'Session completed. Student has been notified to make payment.' };
}

// Get Tutor Schedule (Confirmed appointments)
function getTutorSchedule() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return [];
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    return appointments.filter(apt => 
        apt.tutor_id === currentUser.id && 
        apt.status === 'Confirmed'
    );
}

// Get All Tutor Appointments (for dashboard)
function getTutorAppointments() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return [];
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    return appointments.filter(apt => apt.tutor_id === currentUser.id);
}

// Update Tutor Availability
function updateTutorAvailability(availableDays, availableTimeSlots) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex === -1) {
        return { success: false, message: 'User not found' };
    }
    
    users[userIndex].available_schedule = `${availableDays} - ${availableTimeSlots}`;
    users[userIndex].available_days = availableDays;
    users[userIndex].available_time_slots = availableTimeSlots;
    
    localStorage.setItem('users', JSON.stringify(users));
    
    // Update current user
    const updatedUser = users[userIndex];
    const { password: _, ...userWithoutPassword } = updatedUser;
    localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
    
    return { success: true, message: 'Schedule Updated' };
}

// View Tutor Dashboard (with earnings and sessions)
function viewTutorDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return { earnings: 0, sessions: [] };
    }
    
    const tutor = getUserById(currentUser.id);
    const totalEarnings = parseFloat(tutor?.totalEarnings) || 0;
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const sessions = appointments.filter(apt => apt.tutor_id === currentUser.id);
    
    return {
        earnings: totalEarnings,
        sessions: sessions
    };
}

// Make functions available globally
window.logout = logout;
window.payForAppointment = payForAppointment;
window.startSession = startSession;
window.endSession = endSession;
window.confirmAppointment = confirmAppointment;
window.cancelAppointment = cancelAppointment;
window.cancelSession = cancelSession;
window.deleteAppointment = deleteAppointment;
window.editAppointment = editAppointment;
window.getNotifications = getNotifications;
window.markNotificationAsRead = markNotificationAsRead;


// Add these functions to your existing app.js file

// 4. Appointment Confirmation System - Enhanced
function confirmAppointment(appointmentId, action) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment || appointment.tutor_id !== currentUser.id) {
        return { success: false, message: 'Appointment not found or unauthorized' };
    }
    
    if (action === 'Accept') {
        appointment.status = 'Confirmed';
        appointment.updated_at = new Date().toISOString();
        
        // Generate meeting link when appointment is confirmed
        appointment.meetingLink = generateMeetingLink();
        
        localStorage.setItem('appointments', JSON.stringify(appointments));
        
        // Create notification for student
        createNotification(appointment.student_id, {
            type: 'appointment_confirmed',
            message: `Your appointment with ${currentUser.full_name} has been confirmed!`,
            appointmentId: appointmentId,
            meetingLink: appointment.meetingLink,
            timestamp: new Date().toISOString()
        });
        
        return { success: true, message: 'Appointment confirmed! Meeting link generated.' };
    } else if (action === 'Reject') {
        appointment.status = 'Rejected';
        appointment.updated_at = new Date().toISOString();
        localStorage.setItem('appointments', JSON.stringify(appointments));
        
        // Create notification for student
        createNotification(appointment.student_id, {
            type: 'appointment_rejected',
            message: `Your appointment request with ${currentUser.full_name} has been rejected.`,
            appointmentId: appointmentId,
            timestamp: new Date().toISOString()
        });
        
        return { success: true, message: 'Appointment rejected.' };
    }
    
    return { success: false, message: 'Invalid action' };
}

// 5. Auto-Generated Meeting Link
function generateMeetingLink() {
    // In a real app, this would integrate with Zoom/Google Meet API
    // For demo purposes, we'll generate a mock link
    const meetingId = Math.random().toString(36).substring(2, 15);
    return `https://meet.skooli.com/${meetingId}`;
}

// 6. Rating & Review System
function rateTutor(appointmentId, rating, review) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Student') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment || appointment.student_id !== currentUser.id) {
        return { success: false, message: 'Appointment not found or unauthorized' };
    }
    
    if (appointment.sessionStatus !== 'Completed') {
        return { success: false, message: 'You can only rate completed sessions.' };
    }
    
    const ratings = JSON.parse(localStorage.getItem('ratings') || '[]');
    
    // Check if already rated
    const existingRating = ratings.find(r => r.appointmentId === appointmentId);
    if (existingRating) {
        return { success: false, message: 'You have already rated this session.' };
    }
    
    const newRating = {
        id: generateID(),
        appointmentId: appointmentId,
        tutorId: appointment.tutor_id,
        studentId: currentUser.id,
        rating: rating,
        review: review,
        created_at: new Date().toISOString()
    };
    
    ratings.push(newRating);
    localStorage.setItem('ratings', JSON.stringify(ratings));
    
    // Update tutor's average rating
    updateTutorRating(appointment.tutor_id);
    
    return { success: true, message: 'Thank you for your rating!' };
}

function updateTutorRating(tutorId) {
    const ratings = JSON.parse(localStorage.getItem('ratings') || '[]');
    const tutorRatings = ratings.filter(r => r.tutorId === tutorId);
    
    if (tutorRatings.length === 0) return;
    
    const averageRating = tutorRatings.reduce((sum, r) => sum + r.rating, 0) / tutorRatings.length;
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === tutorId);
    
    if (userIndex !== -1) {
        users[userIndex].averageRating = averageRating.toFixed(1);
        users[userIndex].totalRatings = tutorRatings.length;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

function getTutorRatings(tutorId) {
    const ratings = JSON.parse(localStorage.getItem('ratings') || '[]');
    return ratings.filter(r => r.tutorId === tutorId);
}

// 7. Messaging / Chat System
function sendMessage(recipientId, message, file = null) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { success: false, message: 'Unauthorized' };
    }
    
    const messages = JSON.parse(localStorage.getItem('messages') || '[]');
    
    const newMessage = {
        id: generateID(),
        senderId: currentUser.id,
        recipientId: recipientId,
        message: message,
        file: file,
        timestamp: new Date().toISOString(),
        read: false
    };
    
    messages.push(newMessage);
    localStorage.setItem('messages', JSON.stringify(messages));
    
    // Create notification for recipient
    createNotification(recipientId, {
        type: 'new_message',
        message: `You have a new message from ${currentUser.full_name}`,
        timestamp: new Date().toISOString()
    });
    
    return { success: true, message: 'Message sent!' };
}

function getConversation(userId1, userId2) {
    const messages = JSON.parse(localStorage.getItem('messages') || '[]');
    return messages.filter(msg => 
        (msg.senderId === userId1 && msg.recipientId === userId2) ||
        (msg.senderId === userId2 && msg.recipientId === userId1)
    ).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

function getChatList() {
    const currentUser = getCurrentUser();
    if (!currentUser) return [];
    
    const messages = JSON.parse(localStorage.getItem('messages') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Get unique user IDs that current user has chatted with
    const chatPartners = new Set();
    messages.forEach(msg => {
        if (msg.senderId === currentUser.id) chatPartners.add(msg.recipientId);
        if (msg.recipientId === currentUser.id) chatPartners.add(msg.senderId);
    });
    
    return Array.from(chatPartners).map(partnerId => {
        const partner = users.find(u => u.id === partnerId);
        const lastMessage = messages
            .filter(msg => 
                (msg.senderId === currentUser.id && msg.recipientId === partnerId) ||
                (msg.senderId === partnerId && msg.recipientId === currentUser.id)
            )
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
        
        const unreadCount = messages.filter(msg => 
            msg.senderId === partnerId && 
            msg.recipientId === currentUser.id && 
            !msg.read
        ).length;
        
        return {
            partnerId,
            partnerName: partner ? partner.full_name : 'Unknown User',
            lastMessage: lastMessage ? lastMessage.message : 'No messages yet',
            timestamp: lastMessage ? lastMessage.timestamp : null,
            unreadCount
        };
    }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

function markMessagesAsRead(senderId, recipientId) {
    const messages = JSON.parse(localStorage.getItem('messages') || '[]');
    const updatedMessages = messages.map(msg => {
        if (msg.senderId === senderId && msg.recipientId === recipientId && !msg.read) {
            return { ...msg, read: true };
        }
        return msg;
    });
    localStorage.setItem('messages', JSON.stringify(updatedMessages));
}

// 8. Learning Materials Library
function uploadMaterial(materialData) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'Tutor') {
        return { success: false, message: 'Unauthorized' };
    }
    
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    
    const newMaterial = {
        id: generateID(),
        tutorId: currentUser.id,
        ...materialData,
        created_at: new Date().toISOString(),
        downloads: 0
    };
    
    materials.push(newMaterial);
    localStorage.setItem('materials', JSON.stringify(materials));
    
    return { success: true, message: 'Material uploaded successfully!' };
}

function getTutorMaterials(tutorId) {
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    return materials.filter(m => m.tutorId === tutorId);
}

function getAllMaterials() {
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    return materials.map(material => {
        const tutor = getUserById(material.tutorId);
        return {
            ...material,
            tutorName: tutor ? tutor.full_name : 'Unknown Tutor'
        };
    });
}

function downloadMaterial(materialId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return { success: false, message: 'Unauthorized' };
    }
    
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    const materialIndex = materials.findIndex(m => m.id === materialId);
    
    if (materialIndex === -1) {
        return { success: false, message: 'Material not found' };
    }
    
    // Check if student has a confirmed appointment with this tutor
    if (currentUser.role === 'Student') {
        const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        const hasAccess = appointments.some(apt => 
            apt.student_id === currentUser.id && 
            apt.tutor_id === materials[materialIndex].tutorId && 
            apt.status === 'Confirmed'
        );
        
        if (!hasAccess) {
            return { success: false, message: 'You need to have a confirmed appointment with this tutor to download materials.' };
        }
    }
    
    // Increment download count
    materials[materialIndex].downloads += 1;
    localStorage.setItem('materials', JSON.stringify(materials));
    
    // In a real app, this would trigger the actual file download
    // For demo, we'll just return success
    return { 
        success: true, 
        message: 'Download started!',
        material: materials[materialIndex]
    };
}

// Enhanced Notification System
function createNotification(userId, notification) {
    let notifications = JSON.parse(localStorage.getItem('notifications') || '{}');
    if (!notifications[userId]) {
        notifications[userId] = [];
    }
    notifications[userId].push({
        id: generateID(),
        ...notification,
        read: false
    });
    localStorage.setItem('notifications', JSON.stringify(notifications));
}

function getNotifications(userId) {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '{}');
    return notifications[userId] || [];
}

function markNotificationAsRead(userId, notificationId) {
    let notifications = JSON.parse(localStorage.getItem('notifications') || '{}');
    if (notifications[userId]) {
        const notificationIndex = notifications[userId].findIndex(n => n.id === notificationId);
        if (notificationIndex !== -1) {
            notifications[userId][notificationIndex].read = true;
            localStorage.setItem('notifications', JSON.stringify(notifications));
        }
    }
}

// Make functions available globally
window.confirmAppointment = confirmAppointment;
window.rateTutor = rateTutor;
window.getTutorRatings = getTutorRatings;
window.sendMessage = sendMessage;
window.getConversation = getConversation;
window.getChatList = getChatList;
window.markMessagesAsRead = markMessagesAsRead;
window.uploadMaterial = uploadMaterial;
window.getTutorMaterials = getTutorMaterials;
window.getAllMaterials = getAllMaterials;
window.downloadMaterial = downloadMaterial;
window.getAllTutors = getAllTutors;
window.getUserById = getUserById;

// ============================================
// ENHANCED ANIMATIONS & INTERACTIVE EFFECTS
// ============================================

// Scroll-triggered animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for scroll animations
    const animateElements = document.querySelectorAll(
        '.service-card, .tutor-card, .testimonial-card, .appointment-card, .role-card, .dashboard-stats-card, .highlight-grid article, .section-header'
    );

    animateElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.animation = `fadeInUp 0.6s ease-out ${index * 0.1}s both`;
        observer.observe(el);
    });
}

// Smooth number counter animation for stats
function animateCounter(element, target, duration = 2000) {
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = formatNumber(target);
            clearInterval(timer);
        } else {
            element.textContent = formatNumber(Math.floor(current));
        }
    }, 16);
}

function formatNumber(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K+';
    }
    return Math.floor(num) + '+';
}

// Initialize stat counters on page load
function initStatCounters() {
    const statValues = document.querySelectorAll('.stat-value');
    statValues.forEach(stat => {
        // Skip elements that should not be formatted
        if (stat.classList.contains('no-format') || stat.classList.contains('counted')) {
            return;
        }
        const text = stat.textContent;
        const number = parseInt(text.replace(/[^0-9]/g, ''));
        if (number) {
            stat.classList.add('counted');
            stat.textContent = '0+';
            setTimeout(() => {
                animateCounter(stat, number);
            }, 500);
        }
    });
}

// Parallax effect for hero image
function initParallax() {
    const heroImage = document.querySelector('.hero-image-container');
    if (heroImage) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const rate = scrolled * 0.3;
            heroImage.style.transform = `translateY(${rate}px)`;
        });
    }
}

// Button ripple effect
function addRippleEffect() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');

            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// Add ripple CSS dynamically
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// Card tilt effect on mouse move
function initCardTilt() {
    const cards = document.querySelectorAll('.service-card, .tutor-card, .testimonial-card, .appointment-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });
}

// Typing effect for hero text (optional)
function initTypingEffect() {
    const heroTitle = document.querySelector('.home-copy h1');
    if (heroTitle && !heroTitle.classList.contains('typed')) {
        heroTitle.classList.add('typed');
        const text = heroTitle.textContent;
        heroTitle.textContent = '';
        let i = 0;
        const typeInterval = setInterval(() => {
            if (i < text.length) {
                heroTitle.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(typeInterval);
            }
        }, 50);
    }
}

// Loading animation for async operations
function showLoadingAnimation(element) {
    if (element) {
        element.style.opacity = '0.5';
        element.style.pointerEvents = 'none';
        const spinner = document.createElement('div');
        spinner.className = 'loading-spinner';
        spinner.style.position = 'absolute';
        spinner.style.top = '50%';
        spinner.style.left = '50%';
        spinner.style.transform = 'translate(-50%, -50%)';
        element.style.position = 'relative';
        element.appendChild(spinner);
    }
}

function hideLoadingAnimation(element) {
    if (element) {
        element.style.opacity = '1';
        element.style.pointerEvents = 'auto';
        const spinner = element.querySelector('.loading-spinner');
        if (spinner) {
            spinner.remove();
        }
    }
}

// Smooth scroll to element
function smoothScrollTo(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Initialize all animations when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    initScrollAnimations();
    initStatCounters();
    addRippleEffect();
    initCardTilt();
    
    // Optional: Uncomment to enable parallax
    // initParallax();
    
    // Optional: Uncomment to enable typing effect
    // initTypingEffect();
});

// Re-initialize animations when navigating (for SPA-like behavior)
window.addEventListener('load', function() {
    setTimeout(() => {
        initScrollAnimations();
        initStatCounters();
    }, 100);
});