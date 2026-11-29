// GitHub Pages no tiene backend: el formulario arma un mailto con el mensaje listo.
const form = document.getElementById('contact-form')

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const subject = encodeURIComponent(data.get('subject'))
  const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')}`)
  window.location.href = `mailto:znkcristh@protonmail.com?subject=${subject}&body=${body}`
})
