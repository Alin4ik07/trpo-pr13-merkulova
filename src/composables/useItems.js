import { ref, computed } from 'vue'

export function useItems() {
  const items = ref([])
  const statusFilter = ref('all') // 'all' | 'active' | 'inactive'
  const searchQuery = ref('')
  const selectedId = ref(null)
  const isLoading = ref(false)
  const errorMessage = ref('')

  // Безопасная нормализация элемента (защита от missing_optional в edge_cases.json)
  function normalizeItem(raw, index = 0) {
    return {
      id: Number(raw?.id ?? index + 1),
      title: String(raw?.title ?? 'Без названия'),
      active: Boolean(raw?.active ?? false)
    }
  }

  // Загрузка списка из /data/items.json
  async function loadItems() {
    isLoading.value = true
    errorMessage.value = ''

    try {
      const response = await fetch('/data/items.json')
      if (!response.ok) {
        throw new Error(`Ошибка загрузки данных (HTTP ${response.status})`)
      }

      const data = await response.json()
      items.value = Array.isArray(data)
        ? data.map((item, idx) => normalizeItem(item, idx))
        : []
    } catch (err) {
      errorMessage.value = err.message || 'Не удалось загрузить список элементов'
    } finally {
      isLoading.value = false
    }
  }

  // Применение граничного случая из edge_cases.json (empty_list / missing_optional)
  function applyEdgeCase(edgeCase) {
    errorMessage.value = ''
    selectedId.value = null
    statusFilter.value = 'all'
    searchQuery.value = ''

    const list = Array.isArray(edgeCase?.items) ? edgeCase.items : []
    items.value = list.map((item, idx) => normalizeItem(item, idx))
  }

  // Вычисляемые свойства (computed)
  const filteredItems = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()

    return items.value.filter((item) => {
      const matchesStatus =
        statusFilter.value === 'all' ||
        (statusFilter.value === 'active' && item.active) ||
        (statusFilter.value === 'inactive' && !item.active)

      const matchesQuery =
        query === '' || item.title.toLowerCase().includes(query)

      return matchesStatus && matchesQuery
    })
  })

  const activeCount = computed(() => items.value.filter((i) => i.active).length)
  const inactiveCount = computed(() => items.value.filter((i) => !i.active).length)
  const selectedItem = computed(
    () => items.value.find((i) => i.id === selectedId.value) || null
  )

  // Операции со списком (functions вместо methods)
  function addItem({ title, active = false }) {
    const nextId =
      items.value.reduce((max, item) => Math.max(max, item.id), 0) + 1

    items.value.unshift({
      id: nextId,
      title: title.trim(),
      active: Boolean(active)
    })
  }

  function toggleActive(id) {
    const target = items.value.find((item) => item.id === id)
    if (target) {
      target.active = !target.active
    }
  }

  function removeItem(id) {
    items.value = items.value.filter((item) => item.id !== id)
    if (selectedId.value === id) {
      selectedId.value = null
    }
  }

  function selectItem(id) {
    selectedId.value = selectedId.value === id ? null : id
  }

  function resetFilters() {
    statusFilter.value = 'all'
    searchQuery.value = ''
  }

  return {
    items,
    statusFilter,
    searchQuery,
    selectedId,
    isLoading,
    errorMessage,
    filteredItems,
    activeCount,
    inactiveCount,
    selectedItem,
    loadItems,
    applyEdgeCase,
    addItem,
    toggleActive,
    removeItem,
    selectItem,
    resetFilters
  }
}
