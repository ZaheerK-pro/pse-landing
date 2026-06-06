document.addEventListener('DOMContentLoaded', function () {
  function announceToScreenReader(message, priority) {
    priority = priority || 'polite';
    var announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);

    window.setTimeout(function () {
      if (document.body.contains(announcement)) {
        document.body.removeChild(announcement);
      }
    }, 1000);
  }

  function getFieldLabel(field) {
    var label = document.querySelector('label[for="' + field.id + '"]');
    if (label) return label.textContent;
    return field.placeholder || field.name || 'Field';
  }

  function showFieldError(field, message) {
    var errorElement = document.getElementById(field.id + '-error');

    if (!errorElement) {
      errorElement = document.createElement('div');
      errorElement.id = field.id + '-error';
      errorElement.className = 'field-error';
      errorElement.setAttribute('role', 'alert');
      errorElement.setAttribute('aria-live', 'polite');
      field.parentNode.insertBefore(errorElement, field.nextSibling);
    }

    errorElement.textContent = message;
    field.setAttribute('aria-describedby', errorElement.id);
    field.classList.add('error');
  }

  function clearFieldError(field) {
    var errorElement = document.getElementById(field.id + '-error');
    if (errorElement) {
      errorElement.textContent = '';
    }
    field.removeAttribute('aria-describedby');
    field.classList.remove('error');
  }

  function validateField(field) {
    var value = field.value.trim();
    var isValid = true;
    var errorMessage = '';

    if (field.hasAttribute('required') && !value) {
      isValid = false;
      errorMessage = getFieldLabel(field) + ' is required';
    }

    if (field.type === 'tel' && value) {
      var phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(value.replace(/[\s\-()]/g, ''))) {
        isValid = false;
        errorMessage = 'Please enter a valid phone number';
      }
    }

    field.setAttribute('aria-invalid', (!isValid).toString());

    if (!isValid) {
      showFieldError(field, errorMessage);
    } else {
      clearFieldError(field);
    }

    return isValid;
  }

  function enhanceFormAccessibility() {
    var form = document.querySelector('form');
    if (!form) return;

    var inputs = form.querySelectorAll('input, textarea');

    inputs.forEach(function (input) {
      input.addEventListener('blur', function () {
        validateField(this);
      });

      input.addEventListener('input', function () {
        clearFieldError(this);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var isValid = true;
      inputs.forEach(function (input) {
        if (!validateField(input)) {
          isValid = false;
        }
      });

      if (isValid) {
        announceToScreenReader('Form submitted successfully');
      } else {
        announceToScreenReader('Please correct the errors in the form');
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) {
          firstInvalid.focus();
        }
      }
    });
  }

  function enhanceButtonAccessibility() {
    var buttons = document.querySelectorAll('.register__btn');

    buttons.forEach(function (button) {
      if (!button.hasAttribute('tabindex')) {
        button.setAttribute('tabindex', '0');
      }

      button.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.click();
        }
      });

      button.addEventListener('focus', function () {
        this.classList.add('focused');
      });

      button.addEventListener('blur', function () {
        this.classList.remove('focused');
      });
    });
  }

  function validateColorContrast() {
    var elementsToCheck = [
      '.card__title',
      '.card__para',
      '.appointment__details-text',
      '.exhibition__cards-card h4'
    ];

    elementsToCheck.forEach(function (selector) {
      var elements = document.querySelectorAll(selector);
      elements.forEach(function (element) {
        if (element.closest('.card') || element.closest('.exhibition__cards-card')) {
          element.style.textShadow = '0 1px 3px rgba(0, 0, 0, 0.8)';
        }
      });
    });
  }

  enhanceFormAccessibility();
  enhanceButtonAccessibility();
  validateColorContrast();
});
