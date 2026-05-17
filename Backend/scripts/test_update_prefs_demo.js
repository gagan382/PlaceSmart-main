(async () => {
  try {
    const loginRes = await fetch('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rollno: '001', password: 'student123' }),
    });
    const login = await loginRes.json();
    console.log('LOGIN_RESPONSE:', JSON.stringify(login));

    const token = login.token;

    const body = {
      internship: 2,
      sector_of_interest: '["AI","IT"]',
    };

    const updateRes = await fetch('http://localhost:8080/api/update-preferences', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(body),
    });

    const update = await updateRes.json();
    console.log('UPDATE_RESPONSE:', JSON.stringify(update));
  } catch (err) {
    console.error('TEST ERROR:', err);
  }
})();
