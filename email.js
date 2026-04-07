(function () {
	const PUBLIC_KEY = 'ZcfpQ4aZtGJIN7I1r';
	const SERVICE_ID = 'service_wilk6ir';
	const TEMPLATE_ID = 'template_huiatp9';
	const BUSINESS_EMAIL = 'hello@communityfitnessclub.org';

	function initEmailJs() {
		if (!window.emailjs) {
			console.error('EmailJS SDK not loaded.');
			return false;
		}

		window.emailjs.init({ publicKey: PUBLIC_KEY });
		return true;
	}

	const isReady = initEmailJs();

	function showStatus(element, message, isError) {
		if (!element) {
			return;
		}

		element.textContent = message;
		element.classList.toggle('show', Boolean(message));
		element.classList.toggle('is-error', Boolean(isError));
	}

	function getErrorMessage(error) {
		const text = error && (error.text || error.message) ? error.text || error.message : 'Email could not be sent.';

		if (/recipient|to email|destination|address is empty/i.test(text)) {
			return 'EmailJS template To Email must be set to {{to_email}} in the EmailJS dashboard.';
		}

		if (/template/i.test(text)) {
			return 'EmailJS template is not matching the fields being sent.';
		}

		if (/service/i.test(text)) {
			return 'EmailJS service ID is invalid.';
		}

		if (/public key|account|user id/i.test(text)) {
			return 'EmailJS public key is invalid.';
		}

		return text;
	}

	async function send(templateParams) {
		if (!isReady) {
			throw new Error('Email service is unavailable right now.');
		}

		return window.emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams);
	}

	window.EmailHandler = {
		getStatus: function () {
			return {
				ready: isReady,
				publicKey: PUBLIC_KEY,
				serviceId: SERVICE_ID,
				templateId: TEMPLATE_ID
			};
		},
		sendBooking: async function (data) {
			try {
				await send({
					to_name: data.name,
					to_email: data.email,
					business_email: BUSINESS_EMAIL,
					user_name: data.name,
					user_email: data.email,
					user_phone: data.phone,
					service_name: data.service,
					booking_date: data.date,
					subject: 'Booking confirmation',
					message: 'Your booking has been confirmed.',
					reply_to: BUSINESS_EMAIL
				});

				return { ok: true };
			} catch (error) {
				console.error('Booking email failed:', error);
				return { ok: false, error: error, message: getErrorMessage(error) };
			}
		}
	};

	document.addEventListener('DOMContentLoaded', function () {
		const form = document.getElementById('contact-form');

		if (!form) {
			return;
		}

		const button = form.querySelector('[data-contact-submit]');
		const status = document.getElementById('contact-form-status');
		const success = document.getElementById('contact-success');

		form.addEventListener('submit', async function (event) {
			event.preventDefault();

			const name = document.getElementById('contact-name').value.trim();
			const email = document.getElementById('contact-email').value.trim();
			const subject = document.getElementById('contact-subject').value.trim();
			const message = document.getElementById('contact-message').value.trim();

			if (!name || !email || !message) {
				showStatus(status, 'Please fill in all required fields.', true);
				return;
			}

			if (button) {
				button.disabled = true;
				button.textContent = 'Sending...';
			}

			showStatus(status, 'Sending your message...', false);

			try {
				await send({
					to_name: 'Wellbeing Hub',
					to_email: BUSINESS_EMAIL,
					business_email: BUSINESS_EMAIL,
					user_name: name,
					user_email: email,
					user_phone: '',
					service_name: 'Contact enquiry',
					booking_date: '',
					subject: subject || 'Website contact form',
					message: message,
					reply_to: email
				});

				form.reset();
				form.style.display = 'none';

				if (success) {
					success.style.display = 'block';
				}

				showStatus(status, '', false);

				if (window.showToast) {
					window.showToast("Message sent! We'll get back to you soon.");
				}
			} catch (error) {
				console.error('Contact email failed:', error);
				showStatus(status, getErrorMessage(error), true);
			} finally {
				if (button) {
					button.disabled = false;
					button.textContent = 'Send Message';
				}
			}
		});
	});
})();
