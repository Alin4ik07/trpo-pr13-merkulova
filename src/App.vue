<script setup>
import { ref, onMounted } from 'vue'
import { useItems } from './composables/useItems'

const {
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
} = useItems()

const edgeCases = ref([])

async function loadEdgeCases() {
  try {
    const res = await fetch('/data/edge_cases.json')
    if (res.ok) {
      const data = await res.json()
      edgeCases.value = Array.isArray(data) ? data : []
    }
  } catch {
    edgeCases.value = []
  }
}

onMounted(async () => {
  await Promise.all([loadItems(), loadEdgeCases()])
})
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="header-top">
        <div>
          <h1>Управление элементами (Composition API)</h1>
          <p class="subtitle">Практическая работа №13 — Vue 3 &lt;script setup&gt; + useItems</p>
        </div>

        <div class="edge-switcher" v-if="edgeCases.length">
          <span class="switcher-label">Тест edge_cases:</span>
          <button
            type="button"
            class="state-btn"
            @click="loadItems"
          >
            default (10)
          </button>
          <button
            v-for="ec in edgeCases"
            :key="ec.case"
            type="button"
            class="state-btn"
            @click="applyEdgeCase(ec)"
          >
            {{ ec.case }}
          </button>
        </div>
      </div>
    </header>

    <main class="app-main">
      <!-- Состояние загрузки -->
      <section v-if="isLoading" class="state-box">
        <div class="spinner"></div>
        <p>Загрузка элементов...</p>
      </section>

      <!-- Состояние ошибки -->
      <section v-else-if="errorMessage" class="state-box state-error">
        <h2>Ошибка загрузки</h2>
        <p>{{ errorMessage }}</p>
        <button type="button" class="btn btn-primary" @click="loadItems">
          Повторить
        </button>
      </section>

      <!-- Основной контент -->
      <template v-else>
        <section class="stats-bar">
          <div class="stats-left">
            <span>Всего: <strong>{{ items.length }}</strong></span>
            <span>Активных: <strong>{{ activeCount }}</strong></span>
            <span>Неактивных: <strong>{{ inactiveCount }}</strong></span>
            <span>Показано: <strong>{{ filteredItems.length }}</strong></span>
          </div>
          <div v-if="selectedItem" class="selected-banner">
            Выбран: <strong>{{ selectedItem.title }}</strong> ({{ selectedItem.active ? 'Активен' : 'Неактивен' }})
          </div>
        </section>

        <section v-if="filteredItems.length === 0" class="state-box">
          <h2>Список пуст</h2>
          <p>Элементы не найдены или выбран пустой набор данных.</p>
          <button type="button" class="btn btn-primary" @click="loadItems(); resetFilters()">
            Загрузить исходный список
          </button>
        </section>

        <section v-else class="preview-box">
          <p>Загружено элементов: {{ filteredItems.length }} (компоненты подключаем в следующем шаге)</p>
        </section>
      </template>
    </main>
  </div>
</template>
