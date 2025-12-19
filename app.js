document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('searchForm');
  const cityInput = document.getElementById('city');
  const unitsSelect = document.getElementById('units');
  const resultSection = document.getElementById('result');
  const content = document.getElementById('content');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    const units = unitsSelect.value;
    if (!city) return;

    content.innerHTML = 'Loading...';
    resultSection.classList.remove('hidden');

    try {
      const res = await fetch(`/api/weather?q=${encodeURIComponent(city)}&units=${encodeURIComponent(units)}`);
      if (!res.ok) throw new Error('Failed to fetch weather');
      const data = await res.json();
      // Simple UI
      content.innerHTML = `
        <p><strong>${data.name}, ${data.sys?.country || ''}</strong></p>
        <p>Descr: ${data.weather?.[0]?.description || 'N/A'}</p>
        <p>Temp: ${data.main?.temp ?? 'N/A'} ${units === 'metric' ? '°C' : '°F'}</p>
        <p>Feels like: ${data.main?.feels_like ?? 'N/A'}</p>
        <p>Humidity: ${data.main?.humidity ?? 'N/A'}%</p>
        <p>Wind: ${data.wind?.speed ?? 'N/A'} ${units === 'metric' ? 'm/s' : 'mph'}</p>
      `;
    } catch (err) {
      console.error(err);
      content.innerHTML = `<p style="color: red">Error: ${err.message}</p>`;
    }
  });
});
