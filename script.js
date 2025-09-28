document.addEventListener('DOMContentLoaded', function() {
    
    const form = document.getElementById('registration-form');
    const cardsContainer = document.getElementById('cards-container');
    const tableBody = document.querySelector('#summary-table tbody');
    const liveRegion = document.getElementById('live-region');
    
    
    let profiles = [];
    
    if (localStorage.getItem('profiles')) {
        profiles = JSON.parse(localStorage.getItem('profiles'));
        renderProfiles();
    }
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            const formData = new FormData(form);
            const profile = {
                id: Date.now(), 
                firstName: formData.get('firstName'),
                lastName: formData.get('lastName'),
                email: formData.get('email'),
                programme: formData.get('programme'),
                year: formData.get('year'),
                interests: Array.from(formData.getAll('interests')),
                photo: formData.get('photo') || 'https://via.placeholder.com/300x200?text=Student+Photo'
            };
            
            profiles.push(profile);
            saveProfiles();
            renderProfiles();
            form.reset();
            

            liveRegion.textContent = `Registration successful. ${profile.firstName} ${profile.lastName} has been added.`;
        }
    });
    

    const requiredFields = ['first-name', 'last-name', 'email', 'programme', 'year'];
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        field.addEventListener('blur', () => validateField(fieldId));
    });
    
    
    const emailField = document.getElementById('email');
    emailField.addEventListener('input', () => {
        if (emailField.value && !isValidEmail(emailField.value)) {
            showError('email', 'Please enter a valid email address.');
        } else {
            hideError('email');
        }
    });
    
    
    const interestCheckboxes = document.querySelectorAll('input[name="interests"]');
    interestCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', validateInterests);
    });
    
    
    function validateForm() {
        let isValid = true;

        requiredFields.forEach(fieldId => {
            if (!validateField(fieldId)) {
                isValid = false;
            }
        });
        
    
        if (!validateInterests()) {
            isValid = false;
        }
        
        
        if (emailField.value && !isValidEmail(emailField.value)) {
            showError('email', 'Please enter a valid email address.');
            isValid = false;
        }
        
        if (!isValid) {
            liveRegion.textContent = 'Please fix the errors in the form before submitting.';
        }
        
        return isValid;
    }
    
    function validateField(fieldId) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}-error`);
        
        if (!field.value.trim()) {
            showError(fieldId, 'This field is required.');
            return false;
        } else {
            hideError(fieldId);
            return true;
        }
    }
    
    function validateInterests() {
        const checked = document.querySelectorAll('input[name="interests"]:checked');
        const errorElement = document.getElementById('interests-error');
        
        if (checked.length === 0) {
            errorElement.textContent = 'Please select at least one interest.';
            errorElement.style.display = 'block';
            return false;
        } else {
            errorElement.style.display = 'none';
            return true;
        }
    }
    
    function showError(fieldId, message) {
        const errorElement = document.getElementById(`${fieldId}-error`);
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        
        const field = document.getElementById(fieldId);
        field.setAttribute('aria-invalid', 'true');
    }
    
    function hideError(fieldId) {
        const errorElement = document.getElementById(`${fieldId}-error`);
        errorElement.style.display = 'none';
    
        const field = document.getElementById(fieldId);
        field.removeAttribute('aria-invalid');
    }
    
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    

    function renderProfiles() {

        cardsContainer.innerHTML = '';
        tableBody.innerHTML = '';
        
        if (profiles.length === 0) {
            cardsContainer.innerHTML = '<p>No profiles yet. Register to create your profile card.</p>';
            tableBody.innerHTML = '<tr><td colspan="5">No registered students.</td></tr>';
            return;
        }
        
        
        profiles.forEach(profile => {
            createProfileCard(profile);
            addTableRow(profile);
        });
    }
    
    function createProfileCard(profile) {
        const card = document.createElement('div');
        card.className = 'profile-card';
        card.dataset.id = profile.id;
        
        const interestsHtml = profile.interests.map(interest => 
            `<span class="interest-tag">${interest}</span>`
        ).join('');
        
        card.innerHTML = `
            <img src="${profile.photo}" alt="Profile photo of ${profile.firstName} ${profile.lastName}" class="card-img">
            <div class="card-header">
                <h3>${profile.firstName} ${profile.lastName}</h3>
            </div>
            <div class="card-body">
                <p><strong>Email:</strong> ${profile.email}</p>
                <p><strong>Programme:</strong> ${profile.programme}</p>
                <p><strong>Year:</strong> ${getYearText(profile.year)}</p>
                <div class="interests-list">
                    ${interestsHtml}
                </div>
            </div>
            <div class="card-footer">
                <button class="remove-btn" onclick="removeProfile(${profile.id})">Remove</button>
            </div>
        `;
        
        cardsContainer.appendChild(card);
    }
    
    function addTableRow(profile) {
        const row = document.createElement('tr');
        row.dataset.id = profile.id;
        
        row.innerHTML = `
            <td>${profile.firstName} ${profile.lastName}</td>
            <td>${profile.email}</td>
            <td>${profile.programme}</td>
            <td>${getYearText(profile.year)}</td>
            <td><button class="remove-btn" onclick="removeProfile(${profile.id})">Remove</button></td>
        `;
        
        tableBody.appendChild(row);
    }
    
    function getYearText(yearValue) {
        const years = {
            '1': 'First Year',
            '2': 'Second Year',
            '3': 'Third Year',
            '4': 'Fourth Year',
            '5': 'Postgraduate'
        };
        return years[yearValue] || yearValue;
    }
    window.removeProfile = function(id) {
        profiles = profiles.filter(profile => profile.id !== id);
        saveProfiles();
        renderProfiles();
        
        liveRegion.textContent = 'Profile has been removed.';
    }
    function saveProfiles() {
        localStorage.setItem('profiles', JSON.stringify(profiles));
    }
});