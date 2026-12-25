export async function request(path, method = 'GET', data) {
  const upload = data instanceof File
  const response = await fetch('/api/admin/' + path, {
    method,
    headers: {
      'X-Marat-Admin': '1',
      'Content-Type': upload ? data.type : 'application/json',
    },
    body: upload ? data : JSON.stringify(data),
  })
  if (response.ok) return response.status === 204 ? null : response.json()
  const {status} = response
  const messages = {
    400: 'Проверьте обязательные поля на обоих языках, цены и фотографии.',
    401: path === 'login' ? 'Неверный пароль.' : 'Войдите снова, чтобы сохранить изменения.',
    409: 'Сайт уже изменён в другой вкладке. Скопируйте свои правки и обновите страницу.',
    413: 'Слишком большой файл или слишком много данных.',
    415: 'Выберите фотографию JPEG, PNG или WebP до 36 мегапикселей.',
    429: 'Слишком много попыток. Повторите через 10 минут.',
  }
  const error = new Error(messages[status] || 'Сервер недоступен. Повторите попытку.')
  error.status = status
  if (status === 400) error.field = (await response.json().catch(() => ({}))).field
  throw error
}

const empty = () => ({ru: '', en: ''})
export const newItem = () => ({
  id: 'item-' + crypto.randomUUID(), visible: true, title: empty(), description: empty(),
  details: empty(), image: '', price: {usd: 0, rub: 0, vnd: 0},
})
export const newSection = () => ({
  id: 'section-' + crypto.randomUUID(), visible: true, title: empty(), nav: empty(),
  unit: empty(), badge: empty(), theme: 'white', items: [],
})
