<template>
  <div class="auctions-container">
    <div class="container animate-fade-in" style="padding-top: 105px; padding-bottom: 60px;">
      <div class="page-header">
        <h2 class="page-title">
          {{ route.query.search ? `Resultados para: "${route.query.search}"` : 'Leilões Activos' }}
        </h2>
        <p class="page-subtitle">Encontre os melhores leilões e faça o seu lance agora</p>
        
        <!-- Filtros Activos -->
        <div v-if="route.query.search || route.query.status || route.query.category || route.query.location || hasVehicleFilters" class="active-filters">
          <span v-if="route.query.search" class="filter-badge">
            Pesquisa: <strong>{{ route.query.search }}</strong>
            <button @click="clearSearch" class="clear-btn" title="Limpar pesquisa">&times;</button>
          </span>
          <span v-if="route.query.status" class="filter-badge">
            Estado: <strong>{{ route.query.status === 'active' ? 'Ativo' : 'Terminado' }}</strong>
            <button @click="clearStatus" class="clear-btn" title="Limpar estado">&times;</button>
          </span>
          <span v-if="route.query.category" class="filter-badge">
            Categoria: <strong>{{ route.query.category }}</strong>
            <button @click="clearCategory" class="clear-btn" title="Limpar categoria">&times;</button>
          </span>
          <span v-if="route.query.location" class="filter-badge">
            Província: <strong>{{ route.query.location }}</strong>
            <button @click="clearLocation" class="clear-btn" title="Limpar província">&times;</button>
          </span>
          <span v-if="route.query.make" class="filter-badge">
            Marca: <strong>{{ route.query.make }}</strong>
            <button @click="clearVehicleFilter('make')" class="clear-btn" title="Limpar marca">&times;</button>
          </span>
          <span v-if="route.query.model" class="filter-badge">
            Modelo: <strong>{{ route.query.model }}</strong>
            <button @click="clearVehicleFilter('model')" class="clear-btn" title="Limpar modelo">&times;</button>
          </span>
          <span v-if="route.query.year" class="filter-badge">
            Ano: <strong>{{ route.query.year }}</strong>
            <button @click="clearVehicleFilter('year')" class="clear-btn" title="Limpar ano">&times;</button>
          </span>
          <span v-if="route.query.fuelType" class="filter-badge">
            Combustível: <strong>{{ route.query.fuelType }}</strong>
            <button @click="clearVehicleFilter('fuelType')" class="clear-btn" title="Limpar combustível">&times;</button>
          </span>
          <span v-if="route.query.transmission" class="filter-badge">
            Câmbio: <strong>{{ route.query.transmission }}</strong>
            <button @click="clearVehicleFilter('transmission')" class="clear-btn" title="Limpar câmbio">&times;</button>
          </span>
          <span v-if="route.query.bodyType" class="filter-badge">
            Tipo: <strong>{{ route.query.bodyType }}</strong>
            <button @click="clearVehicleFilter('bodyType')" class="clear-btn" title="Limpar tipo">&times;</button>
          </span>
          <span v-if="route.query.condition" class="filter-badge">
            Estado: <strong>{{ route.query.condition }}</strong>
            <button @click="clearVehicleFilter('condition')" class="clear-btn" title="Limpar estado">&times;</button>
          </span>
          <span v-if="route.query.conditionLevel" class="filter-badge">
            Nível: <strong>{{ getConditionLevelLabel(route.query.conditionLevel) }}</strong>
            <button @click="clearVehicleFilter('conditionLevel')" class="clear-btn" title="Limpar nível">&times;</button>
          </span>
          <span v-if="route.query.maxMileage" class="filter-badge">
            Quilometragem: <strong>{{ parseInt(route.query.maxMileage).toLocaleString('pt-MZ') }} km</strong>
            <button @click="clearVehicleFilter('maxMileage')" class="clear-btn" title="Limpar quilometragem">&times;</button>
          </span>
        </div>
      </div>

      <!-- Filters Bar (Category Chips & Location Select) -->
      <div class="filters-wrapper">
        <div class="categories-bar">
          <button
            @click="selectCategory('')"
            class="category-chip"
            :class="{ active: !route.query.category }"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span>Todos</span>
          </button>
          <button
            v-for="cat in categories"
            :key="cat._id"
            @click="selectCategory(cat.name)"
            class="category-chip"
            :class="{ active: route.query.category === cat.name }"
          >
            <span v-html="getCategoryIcon(getCategoryEmoji(cat.name))"></span>
            <span>{{ cat.name }}</span>
          </button>
        </div>

        <div class="location-filter-box">
          <svg xmlns="http://www.w3.org/2000/svg" class="location-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <select :value="route.query.location || ''" @change="onLocationChange" class="location-select">
            <option value="">Todas as Províncias</option>
            <option v-for="prov in provinces" :key="prov" :value="prov">{{ prov }}</option>
          </select>
        </div>
      </div>

      <!-- Vehicle Filters (shown only for automotive category) -->
      <div v-if="isAutomotiveCategory" class="vehicle-filters-section">
        <div class="vehicle-filters-header">
          <h4 class="vehicle-filters-title">
            <svg xmlns="http://www.w3.org/2000/svg" class="vehicle-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Filtros de Veículo
          </h4>
          <button @click="clearVehicleFilters" class="clear-vehicle-filters" v-if="hasVehicleFilters">
            Limpar Filtros
          </button>
        </div>
        
        <div class="vehicle-filters-grid">
          <!-- Make Filter -->
          <div class="filter-item">
            <label class="filter-label">Marca</label>
            <select v-model="vehicleFilters.make" @change="applyVehicleFilters" class="filter-select">
              <option value="">Todas</option>
              <option v-for="make in availableMakes" :key="make.name" :value="make.name">
                {{ make.name }}
              </option>
            </select>
          </div>

          <!-- Model Filter -->
          <div class="filter-item">
            <label class="filter-label">Modelo</label>
            <select v-model="vehicleFilters.model" @change="applyVehicleFilters" class="filter-select" :disabled="!vehicleFilters.make">
              <option value="">Todos</option>
              <option v-for="model in availableModels" :key="model" :value="model">
                {{ model }}
              </option>
            </select>
          </div>

          <!-- Year Filter -->
          <div class="filter-item">
            <label class="filter-label">Ano</label>
            <select v-model="vehicleFilters.year" @change="applyVehicleFilters" class="filter-select">
              <option value="">Todos</option>
              <option v-for="year in vehicleYears" :key="year" :value="year">
                {{ year }}
              </option>
            </select>
          </div>

          <!-- Fuel Type Filter -->
          <div class="filter-item">
            <label class="filter-label">Combustível</label>
            <select v-model="vehicleFilters.fuelType" @change="applyVehicleFilters" class="filter-select">
              <option value="">Todos</option>
              <option value="Gasolina">Gasolina</option>
              <option value="Diesel">Diesel</option>
              <option value="Híbrido">Híbrido</option>
              <option value="Elétrico">Elétrico</option>
              <option value="GPL">GPL</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <!-- Transmission Filter -->
          <div class="filter-item">
            <label class="filter-label">Câmbio</label>
            <select v-model="vehicleFilters.transmission" @change="applyVehicleFilters" class="filter-select">
              <option value="">Todos</option>
              <option value="Manual">Manual</option>
              <option value="Automático">Automático</option>
              <option value="CVT">CVT</option>
              <option value="DSG">DSG</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <!-- Body Type Filter -->
          <div class="filter-item">
            <label class="filter-label">Tipo</label>
            <select v-model="vehicleFilters.bodyType" @change="applyVehicleFilters" class="filter-select">
              <option value="">Todos</option>
              <option value="Sedan">Sedan</option>
              <option value="Hatchback">Hatchback</option>
              <option value="SUV">SUV</option>
              <option value="Coupé">Coupé</option>
              <option value="Van">Van</option>
              <option value="Pickup">Pickup</option>
              <option value="Carrinha">Carrinha</option>
              <option value="Motociclo">Motociclo</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <!-- Condition Filter -->
          <div class="filter-item">
            <label class="filter-label">Estado</label>
            <select v-model="vehicleFilters.condition" @change="applyVehicleFilters" class="filter-select">
              <option value="">Todos</option>
              <option value="Novo">Novo</option>
              <option value="Seminovo">Seminovo</option>
              <option value="Usado">Usado</option>
              <option value="Reformado">Reformado</option>
              <option value="Para Peças">Para Peças</option>
            </select>
          </div>

          <!-- Condition Level Filter -->
          <div class="filter-item">
            <label class="filter-label">Nível</label>
            <select v-model="vehicleFilters.conditionLevel" @change="applyVehicleFilters" class="filter-select">
              <option value="">Todos</option>
              <option value="1">Nível 1 - Excelente</option>
              <option value="2">Nível 2 - Bom</option>
              <option value="3">Nível 3 - Regular</option>
              <option value="4">Nível 4 - Para Peças</option>
            </select>
          </div>

          <!-- Mileage Range Filter -->
          <div class="filter-item">
            <label class="filter-label">Quilometragem Máx. (km)</label>
            <input 
              type="number" 
              v-model="vehicleFilters.maxMileage" 
              @input="debounceVehicleFilters"
              class="filter-input"
              placeholder="Ex: 50000"
            />
          </div>
        </div>
      </div>

      <div v-if="loading" class="loading-grid">
        <div v-for="n in 6" :key="n" class="skeleton-card"></div>
      </div>
      <div v-else-if="auctions.length === 0" class="empty-state">
        <div class="empty-icon"><Tag :size="56" :stroke-width="1.5" /></div>
        <h3>Nenhum leilão disponível</h3>
        <p>De momento não existem leilões activos. Volte mais tarde.</p>
      </div>
      <div v-else class="auction-grid">
        <div
          v-for="auction in auctions"
          :key="auction.id"
          v-reveal
          class="auction-card"
          @click="goToAuction(auction._id)"
        >
          <img
            :src="getCardImageUrl(auction.imageUrl)"
            :alt="auction.title"
            class="card-img"
            loading="lazy"
            decoding="async"
          />
          <div class="card-scrim"></div>

          <div class="card-top-meta">
            <span class="card-status" :class="auction.status">
              {{ auction.status === 'active' ? 'Activo' : (auction.status === 'upcoming' ? 'Agendado' : 'Terminado') }}
            </span>
            <span class="card-location-tag">
              <MapPin :size="12" /> {{ auction.location || 'Maputo' }}
            </span>
          </div>

          <div class="card-overlay-bottom">
            <h3 class="auction-title">{{ auction.title }}</h3>
            <p class="price-line">
              {{ auction.status === 'upcoming' ? 'A partir de' : 'Lance actual:' }}
              <strong>{{ formatCurrency(auction.status === 'upcoming' ? auction.startingPrice : auction.currentPrice) }}</strong>
              <span v-if="auction.applyTax !== false" class="tax-tag">
                · {{ auction.taxInclusive ? 'IVA incl.' : '+ IVA' }}
              </span>
            </p>
            <p class="time-line" :class="{ 'time-urgent': isEndingSoon(auction) }">
              {{ auction.status === 'finished'
                ? 'Leilão terminado'
                : (auction.status === 'upcoming' ? 'Começa em ' : 'Termina em ') + getCountdownText(auction.status === 'upcoming' ? auction.startTime : auction.endTime)
              }}
            </p>
            <div class="card-actions">
              <button type="button" class="btn-card-primary" @click.stop="goToAuction(auction._id)">
                {{ auction.status === 'active' ? 'Licitar' : 'Ver Leilão' }}
              </button>
              <button type="button" class="btn-card-secondary" @click.stop="goToAuction(auction._id)">
                Saber mais
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { API_URL } from '../services/api';
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import { getCardImageUrl } from '../utils/imageOptimizer';
import { Tag, MapPin, ArrowRight } from '@lucide/vue';

const auctions = ref([]);
const categories = ref([]);
const loading = ref(true);
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

// Vehicle filters state
const vehicleFilters = ref({
  make: '',
  model: '',
  year: '',
  fuelType: '',
  transmission: '',
  bodyType: '',
  condition: '',
  conditionLevel: '',
  maxMileage: ''
});

let vehicleFilterTimeout = null;

const fetchCategories = async () => {
  try {
    const apiUrl = API_URL;
    const res = await axios.get(`${apiUrl}/api/categories`);
    categories.value = res.data.data;
  } catch (err) {
    console.error('Failed to load categories:', err);
  }
};

const fetchAuctions = async () => {
  loading.value = true;
  try {
    const apiUrl = API_URL;
    const searchVal = route.query.search || '';
    const statusVal = route.query.status || '';
    const categoryVal = route.query.category || '';
    const locationVal = route.query.location || '';
    
    // Vehicle filters
    const makeVal = route.query.make || '';
    const modelVal = route.query.model || '';
    const yearVal = route.query.year || '';
    const yearMaxVal = route.query.yearMax || '';
    const minPriceVal = route.query.minPrice || '';
    const maxPriceVal = route.query.maxPrice || '';
    const fuelTypeVal = route.query.fuelType || '';
    const transmissionVal = route.query.transmission || '';
    const bodyTypeVal = route.query.bodyType || '';
    const conditionVal = route.query.condition || '';
    const maxMileageVal = route.query.maxMileage || '';
    
    let url = `${apiUrl}/api/auctions`;
    const params = [];
    if (searchVal) params.push(`search=${encodeURIComponent(searchVal)}`);
    if (statusVal) params.push(`status=${encodeURIComponent(statusVal)}`);
    if (categoryVal) params.push(`category=${encodeURIComponent(categoryVal)}`);
    if (locationVal) params.push(`location=${encodeURIComponent(locationVal)}`);
    if (makeVal) params.push(`make=${encodeURIComponent(makeVal)}`);
    if (modelVal) params.push(`model=${encodeURIComponent(modelVal)}`);
    if (yearVal) params.push(`year=${encodeURIComponent(yearVal)}`);
    if (yearMaxVal) params.push(`yearMax=${encodeURIComponent(yearMaxVal)}`);
    if (minPriceVal) params.push(`minPrice=${encodeURIComponent(minPriceVal)}`);
    if (maxPriceVal) params.push(`maxPrice=${encodeURIComponent(maxPriceVal)}`);
    if (fuelTypeVal) params.push(`fuelType=${encodeURIComponent(fuelTypeVal)}`);
    if (transmissionVal) params.push(`transmission=${encodeURIComponent(transmissionVal)}`);
    if (bodyTypeVal) params.push(`bodyType=${encodeURIComponent(bodyTypeVal)}`);
    if (conditionVal) params.push(`condition=${encodeURIComponent(conditionVal)}`);
    if (maxMileageVal) params.push(`maxMileage=${encodeURIComponent(maxMileageVal)}`);
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }

    // Pass authentication token so backend can determine if user is admin
    const headers = {};
    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`;
    }

    console.log('[fetchAuctions] User is admin:', authStore.isAdmin);
    console.log('[fetchAuctions] Request URL:', url);
    console.log('[fetchAuctions] Has token:', !!authStore.token);

    const res = await axios.get(url, { headers });
    auctions.value = res.data.data;
    
    // Double-check filtering on frontend for non-admin users
    if (!authStore.isAdmin) {
      const filteredAuctions = auctions.value.filter(auction => 
        auction.status !== 'finished' && auction.status !== 'ended'
      );
      console.log('[fetchAuctions] Frontend filter applied:', auctions.value.length, '->', filteredAuctions.length);
      auctions.value = filteredAuctions;
    }
    
    console.log('[fetchAuctions] Final auctions count:', auctions.value.length);
    console.log('[fetchAuctions] Auctions statuses:', auctions.value.map(a => a.status));
  } catch (err) {
    console.error('[fetchAuctions] Error:', err);
  } finally {
    loading.value = false;
  }
};

const selectCategory = (catName) => {
  const query = { ...route.query };
  if (catName) {
    query.category = catName;
  } else {
    delete query.category;
  }
  router.push({ path: '/auctions', query });
};

const clearSearch = () => {
  const query = { ...route.query };
  delete query.search;
  router.push({ path: '/auctions', query });
};

const clearStatus = () => {
  const query = { ...route.query };
  delete query.status;
  router.push({ path: '/auctions', query });
};

const clearCategory = () => {
  selectCategory('');
};

const provinces = [
  'Maputo Cidade',
  'Maputo Província',
  'Gaza',
  'Inhambane',
  'Sofala (Beira)',
  'Manica',
  'Tete',
  'Zambézia',
  'Nampula',
  'Niassa',
  'Cabo Delgado (Pemba)'
];

const onLocationChange = (event) => {
  const loc = event.target.value;
  const query = { ...route.query };
  if (loc) {
    query.location = loc;
  } else {
    delete query.location;
  }
  router.push({ path: '/auctions', query });
};

const clearLocation = () => {
  const query = { ...route.query };
  delete query.location;
  router.push({ path: '/auctions', query });
};

const goToAuction = (id) => {
  router.push(`/auction/${id}`);
};

const formatCurrency = (value) => {
  if (value === undefined || value === null) return '0,00 MZN';
  const formatted = new Intl.NumberFormat('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  return `${formatted} MZN`;
};

// --- Countdown timer logic ---
const now = ref(new Date());
let countdownInterval = null;

const getCountdownText = (targetDateString) => {
  if (!targetDateString) return '';
  const diff = new Date(targetDateString).getTime() - now.value.getTime();
  if (diff <= 0) return 'Terminado';
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  return `${minutes}m ${seconds}s`;
};

const isEndingSoon = (auction) => {
  if (auction.status !== 'active' || !auction.endTime) return false;
  const diff = new Date(auction.endTime).getTime() - now.value.getTime();
  return diff > 0 && diff < 5 * 60 * 1000;
};

const getCategoryEmoji = (name) => {
  const norm = name.toLowerCase();
  if (norm.includes('veiculo') || norm.includes('carro') || norm.includes('moto') || norm.includes('automovel')) return 'car';
  if (norm.includes('imovel') || norm.includes('casa') || norm.includes('apartamento') || norm.includes('equipamento')) return 'home';
  if (norm.includes('eletronica') || norm.includes('tecnologia') || norm.includes('computador') || norm.includes('telemovel')) return 'electronics';
  if (norm.includes('mobiliario') || norm.includes('decoracao') || norm.includes('moveis')) return 'furniture';
  if (norm.includes('maquinaria') || norm.includes('industrial') || norm.includes('fabrica')) return 'industry';
  if (norm.includes('outro') || norm.includes('geral') || norm.includes('bens')) return 'package';
  return 'tag';
};

const getCategoryIcon = (emojiType) => {
  const icons = {
    car: '<svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /><path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" /></svg>',
    home: '<svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>',
    electronics: '<svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>',
    furniture: '<svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>',
    industry: '<svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>',
    package: '<svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>',
    tag: '<svg xmlns="http://www.w3.org/2000/svg" class="category-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>'
  };
  return icons[emojiType] || icons.tag;
};

// Vehicle filter computed properties
const isAutomotiveCategory = computed(() => {
  const selectedCategory = categories.value.find(cat => cat.name === route.query.category);
  return selectedCategory && selectedCategory.isAutomotive;
});

const availableMakes = computed(() => {
  const selectedCategory = categories.value.find(cat => cat.name === route.query.category);
  return selectedCategory && selectedCategory.makes ? selectedCategory.makes : [];
});

const availableModels = computed(() => {
  const selectedMake = availableMakes.value.find(make => make.name === vehicleFilters.value.make);
  return selectedMake ? selectedMake.popularModels : [];
});

const vehicleYears = computed(() => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear + 1; year >= 1990; year--) {
    years.push(year);
  }
  return years;
});

const hasVehicleFilters = computed(() => {
  return Object.values(vehicleFilters.value).some(val => val !== '' && val !== null && val !== undefined);
});

// Vehicle filter functions
const applyVehicleFilters = () => {
  const query = { ...route.query };
  
  // Add vehicle filters to query
  if (vehicleFilters.value.make) query.make = vehicleFilters.value.make;
  else delete query.make;
  
  if (vehicleFilters.value.model) query.model = vehicleFilters.value.model;
  else delete query.model;
  
  if (vehicleFilters.value.year) query.year = vehicleFilters.value.year;
  else delete query.year;
  
  if (vehicleFilters.value.fuelType) query.fuelType = vehicleFilters.value.fuelType;
  else delete query.fuelType;
  
  if (vehicleFilters.value.transmission) query.transmission = vehicleFilters.value.transmission;
  else delete query.transmission;
  
  if (vehicleFilters.value.bodyType) query.bodyType = vehicleFilters.value.bodyType;
  else delete query.bodyType;
  
  if (vehicleFilters.value.condition) query.condition = vehicleFilters.value.condition;
  else delete query.condition;
  
  if (vehicleFilters.value.conditionLevel) query.conditionLevel = vehicleFilters.value.conditionLevel;
  else delete query.conditionLevel;
  
  if (vehicleFilters.value.maxMileage) query.maxMileage = vehicleFilters.value.maxMileage;
  else delete query.maxMileage;
  
  router.push({ path: '/auctions', query });
};

const debounceVehicleFilters = () => {
  if (vehicleFilterTimeout) clearTimeout(vehicleFilterTimeout);
  vehicleFilterTimeout = setTimeout(() => {
    applyVehicleFilters();
  }, 500);
};

const clearVehicleFilters = () => {
  vehicleFilters.value = {
    make: '',
    model: '',
    year: '',
    fuelType: '',
    transmission: '',
    bodyType: '',
    condition: '',
    conditionLevel: '',
    maxMileage: ''
  };
  
  const query = { ...route.query };
  delete query.make;
  delete query.model;
  delete query.year;
  delete query.fuelType;
  delete query.transmission;
  delete query.bodyType;
  delete query.condition;
  delete query.conditionLevel;
  delete query.maxMileage;
  
  router.push({ path: '/auctions', query });
};

const clearVehicleFilter = (filterKey) => {
  vehicleFilters.value[filterKey] = '';
  
  const query = { ...route.query };
  delete query[filterKey];
  
  router.push({ path: '/auctions', query });
};

const syncVehicleFiltersFromQuery = () => {
  vehicleFilters.value = {
    make: route.query.make || '',
    model: route.query.model || '',
    year: route.query.year || '',
    fuelType: route.query.fuelType || '',
    transmission: route.query.transmission || '',
    bodyType: route.query.bodyType || '',
    condition: route.query.condition || '',
    conditionLevel: route.query.conditionLevel || '',
    maxMileage: route.query.maxMileage || ''
  };
};

const getConditionLevelLabel = (level) => {
  const labels = {
    '1': 'Excelente',
    '2': 'Bom',
    '3': 'Regular',
    '4': 'Para Peças'
  };
  return labels[level] || level;
};

// Watch query parameters
watch(() => route.query.search, () => {
  fetchAuctions();
});
watch(() => route.query.status, () => {
  fetchAuctions();
});
watch(() => route.query.category, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.location, () => {
  fetchAuctions();
});
watch(() => route.query.make, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.model, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.year, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.fuelType, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.transmission, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.bodyType, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.condition, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.conditionLevel, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});
watch(() => route.query.maxMileage, () => {
  syncVehicleFiltersFromQuery();
  fetchAuctions();
});

onMounted(() => {
  fetchCategories();
  syncVehicleFiltersFromQuery();
  fetchAuctions();
  
  countdownInterval = setInterval(() => {
    now.value = new Date();
  }, 1000);
});

onUnmounted(() => {
  if (countdownInterval) clearInterval(countdownInterval);
});
</script>

<style scoped>
.auctions-container {
  min-height: 100vh;
  background-color: #f9fafb;
}

.page-header {
  margin-bottom: 2.5rem;
}

/* ─── Categories Bar ─── */
.categories-bar {
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  padding: 0.5rem 0.25rem 1.5rem;
  margin-bottom: 2rem;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.categories-bar::-webkit-scrollbar {
  display: none;
}

.category-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.25rem;
  border-radius: 30px;
  background-color: #ffffff;
  color: var(--text-secondary);
  border: 1px solid #e5e7eb;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.category-icon {
  width: 18px;
  height: 18px;
  stroke-width: 2;
}

.location-icon {
  width: 18px;
  height: 18px;
  stroke-width: 2;
  margin-right: 0.5rem;
}

.vehicle-icon {
  width: 20px;
  height: 20px;
  stroke-width: 2;
  margin-right: 0.5rem;
}

.category-chip:hover {
  background-color: #f3f4f6;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border-color: #d1d5db;
}

.category-chip.active {
  background-color: #1a56db;
  color: #ffffff;
  border-color: #1a56db;
  box-shadow: 0 4px 14px rgba(26, 86, 219, 0.3);
  font-weight: 600;
}

.active-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.filter-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background-color: var(--btn-secondary-bg);
  color: var(--text-secondary);
  padding: 0.35rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  border: 1px solid #e5e7eb;
}

.clear-btn {
  background: none;
  border: none;
  font-size: 1.1rem;
  font-weight: bold;
  color: var(--text-light);
  cursor: pointer;
  line-height: 1;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  transition: all 0.2s;
}

.clear-btn:hover {
  background-color: rgba(0,0,0,0.1);
  color: var(--text-primary);
}

.page-title {
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.page-subtitle {
  font-size: 1rem;
  color: var(--text-light);
}

/* ─── Auction Grid ─── */
.auction-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 1.5rem;
}

/* ─── Tesla Showcase Photographic Card ─── */
.auction-card {
  position: relative;
  height: 390px;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  background-color: #171a20;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.auction-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 36px rgba(23, 26, 32, 0.16);
}

.card-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 0;
}

.auction-card:hover .card-img {
  transform: scale(1.04);
}

.card-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    to bottom,
    rgba(23, 26, 32, 0.38) 0%,
    rgba(23, 26, 32, 0.05) 38%,
    rgba(23, 26, 32, 0.72) 78%,
    rgba(23, 26, 32, 0.9) 100%
  );
}

.card-top-meta {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.15rem 1.25rem;
  gap: 0.5rem;
}

.card-status {
  padding: 0.28rem 0.65rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.card-status.active {
  background-color: rgba(62, 106, 225, 0.92);
  color: #ffffff;
}

.card-status.upcoming {
  background-color: rgba(255, 255, 255, 0.9);
  color: #171a20;
}

.card-status.finished {
  background-color: rgba(23, 26, 32, 0.72);
  color: rgba(255, 255, 255, 0.85);
}

.card-location-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  color: #ffffff;
  background: rgba(23, 26, 32, 0.45);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  padding: 0.26rem 0.6rem;
  border-radius: 4px;
}

.card-overlay-bottom {
  position: relative;
  z-index: 2;
  padding: 1.5rem 1.35rem 1.35rem;
  text-align: left;
  color: #ffffff;
}

.auction-title {
  font-size: 1.45rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #ffffff;
  line-height: 1.2;
  margin-bottom: 0.35rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.price-line {
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.92);
  margin-bottom: 0.2rem;
}

.price-line strong {
  color: #ffffff;
  font-weight: 600;
}

.tax-tag {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.75);
}

.time-line {
  font-size: 0.78rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.78);
  margin-bottom: 1rem;
}

.time-urgent {
  color: #fca5a5;
  animation: urgentPulse 1.1s ease-in-out infinite;
}

@keyframes urgentPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

.card-actions {
  display: flex;
  gap: 0.6rem;
}

.btn-card-primary,
.btn-card-secondary {
  flex: 1;
  padding: 0.65rem 1rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.15s ease;
  text-align: center;
}

.btn-card-primary {
  background-color: #3e6ae1;
  color: #ffffff;
}

.btn-card-primary:hover {
  background-color: #3457b1;
}

.btn-card-secondary {
  background-color: #ffffff;
  color: #171a20;
}

.btn-card-secondary:hover {
  background-color: #f0f0f0;
}

@media (max-width: 600px) {
  .auction-grid {
    grid-template-columns: 1fr;
  }

  .auction-card {
    height: 360px;
  }
}

/* ─── Loading skeletons ─── */
.loading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.skeleton-card {
  height: 380px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  border-radius: 12px;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ─── Empty state ─── */
.empty-state {
  text-align: center;
  padding: 5rem 1rem;
  color: var(--text-light);
}

.empty-icon {
  font-size: 3.5rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  font-size: 1.25rem;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
}

.empty-state p {
  font-size: 0.9rem;
}

/* ─── Filters Wrapper & Location Select ─── */
.filters-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.categories-bar {
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  padding: 0.5rem 0.25rem;
  flex: 1;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.location-filter-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  border: 1px solid #e5e7eb;
  padding: 0.4rem 0.85rem;
  border-radius: 30px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.location-icon {
  font-size: 1rem;
}

.location-select {
  border: none;
  background: transparent;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-primary);
  outline: none;
  cursor: pointer;
  padding-right: 0.5rem;
}

.card-location-tag {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(8px);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.2rem 0.6rem;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.25);
}

/* ─── Mobile ─── */
@media (max-width: 580px) {
  .auction-grid,
  .loading-grid {
    grid-template-columns: 1fr;
  }
  .filters-wrapper {
    flex-direction: column;
    align-items: stretch;
  }
  .location-filter-box {
    width: 100%;
    justify-content: center;
  }
  .vehicle-filters-grid {
    grid-template-columns: 1fr;
  }
}

/* ─── Vehicle Filters Section ─── */
.vehicle-filters-section {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.vehicle-filters-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #f3f4f6;
}

.vehicle-filters-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.clear-vehicle-filters {
  background: none;
  border: none;
  color: var(--btn-primary-bg);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  transition: all 0.2s;
}

.clear-vehicle-filters:hover {
  background: #eff6ff;
}

.vehicle-filters-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.filter-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-select,
.filter-input {
  padding: 0.6rem 0.85rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--text-primary);
  background: #ffffff;
  transition: all 0.2s;
  outline: none;
}

.filter-select:hover,
.filter-input:hover {
  border-color: #d1d5db;
}

.filter-select:focus,
.filter-input:focus {
  border-color: var(--btn-primary-bg);
  box-shadow: 0 0 0 3px rgba(26, 86, 219, 0.1);
}

.filter-select:disabled {
  background: #f9fafb;
  color: #9ca3af;
  cursor: not-allowed;
}

@media (max-width: 1024px) {
  .vehicle-filters-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .vehicle-filters-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
