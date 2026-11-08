<template>
  <div class="home-container">
    <!-- Welcome Experience (Antigravity Interactive Wave Particles) -->
    <Transition name="fade-welcome">
      <div v-if="showWelcomeCard" class="antigravity-welcome-screen" @mousemove="handleMouseMove">
        <!-- Interactive Canvas for Floating Wave Particles -->
        <canvas ref="particleCanvasRef" class="antigravity-canvas"></canvas>

        <button class="antigravity-close-btn" @click="closeWelcomeCard" aria-label="Fechar">
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div class="antigravity-content">
          <div class="antigravity-pill-badge">
            <img src="/logo prime.png" alt="Prime Auction" class="antigravity-logo" />
            <span>Prime Auction</span>
          </div>

          <h1 class="antigravity-title">
            Descubra o Futuro dos <br />
            <span class="gradient-text">Leilões em Moçambique</span>
          </h1>

          <p class="antigravity-subtitle">
            Licitações em tempo real, liquidação instantânea via M-Pesa e veículos 100% auditados.
          </p>

          <div class="antigravity-actions">
            <button @click="closeWelcomeCard" class="antigravity-btn-primary">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              <span>Explorar Leilões</span>
            </button>
            <router-link to="/register" @click="closeWelcomeCard" class="antigravity-btn-secondary">
              Criar Conta Grátis
            </router-link>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Hero Section -->
    <section class="hero-section">
      <!-- Background Slides for Cross-Fade -->
      <div class="hero-bg-slides">
        <div 
          v-for="(imgUrl, idx) in heroImagesList" 
          :key="idx" 
          class="hero-bg-slide"
          :class="{ active: idx === activeIndex }"
          :style="{ backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.55) 100%), url(${imgUrl})` }"
        ></div>
      </div>

      <div class="hero-content animate-fade-in" style="z-index: 2; position: relative;">
        <h1 
          ref="heroTitleRef" 
          class="hero-title hero-title-glowing" 
          :class="{ 'in-view': isHeroInView }"
        >
          Seu Próximo Carro
        </h1>
      </div>
      
      <div class="hero-actions animate-fade-in" style="animation-delay: 0.3s; z-index: 2; position: relative;">
        <a @click.prevent="scrollDown" href="#search-section" class="btn btn-primary btn-pill hero-btn">Explore os Leilões</a>
        <router-link to="/register" class="btn btn-secondary btn-pill hero-btn">Criar Conta Grátis</router-link>
      </div>

      <!-- Floating Ribbon Bar at the bottom of Hero -->
      <div class="hero-floating-ribbon animate-fade-in">
        <div class="ribbon-item">
          <span class="ribbon-icon">
            <svg xmlns="http://www.w3.org/2000/svg" class="ribbon-icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </span>
          <div class="ribbon-text">
            <strong>Liquidação Instantânea</strong>
            <span>Pagamento direto via Vodacom M-Pesa</span>
          </div>
        </div>
        <div class="ribbon-divider"></div>
        <div class="ribbon-item">
          <svg xmlns="http://www.w3.org/2000/svg" class="ribbon-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <div class="ribbon-text">
            <strong>100% Verificado</strong>
            <span>Plataforma e artigos auditados</span>
          </div>
        </div>
        <div class="ribbon-divider"></div>
        <div class="ribbon-item">
          <svg xmlns="http://www.w3.org/2000/svg" class="ribbon-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <div class="ribbon-text">
            <strong>Leilões de Luxo</strong>
            <span>Oportunidades únicas em Moçambique</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Search Section (Pesquisar Leilões) -->
    <section class="search-section" id="search-section">
      <div class="container">
        <h2 class="search-section-title">Pesquisar Leilões de Veículos</h2>
        <form @submit.prevent="handleSearch" class="search-bar-form">
          <div class="search-input-wrapper">
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Digite a marca, modelo ou palavra-chave..." 
              class="search-input"
            />
            <button type="submit" class="search-icon-btn" aria-label="Pesquisar">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </div>
          <router-link to="/auctions" class="btn btn-advanced-search">Pesquisa Avançada</router-link>
        </form>
        
        <!-- Vehicle Quick Filters -->
        <div class="vehicle-quick-filters">
          <span class="filter-label">Filtros rápidos:</span>
          <select v-model="quickFilters.make" @change="applyQuickFilters" class="quick-filter-select">
            <option value="">Todas as Marcas</option>
            <option v-for="make in popularMakes" :key="make" :value="make">{{ make }}</option>
          </select>
          <select v-model="quickFilters.year" @change="applyQuickFilters" class="quick-filter-select">
            <option value="">Todos os Anos</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
            <option value="2021">2021</option>
            <option value="2020">2020</option>
            <option value="2019">2019</option>
            <option value="2018">2018</option>
            <option value="older">Antes de 2018</option>
          </select>
          <select v-model="quickFilters.priceRange" @change="applyQuickFilters" class="quick-filter-select">
            <option value="">Todos os Preços</option>
            <option value="0-500000">0 - 500.000 MZN</option>
            <option value="500000-1000000">500.000 - 1.000.000 MZN</option>
            <option value="1000000-2000000">1.000.000 - 2.000.000 MZN</option>
            <option value="2000000+">Acima de 2.000.000 MZN</option>
          </select>
          <button v-if="hasQuickFilters" @click="clearQuickFilters" class="clear-filters-btn">Limpar</button>
        </div>
        
        <div class="quick-categories">
          <span class="quick-categories-label">Marcas populares:</span>
          <router-link to="/auctions?category=Veículos&make=Toyota" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Toyota
          </router-link>
          <router-link to="/auctions?category=Veículos&make=Volkswagen" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Volkswagen
          </router-link>
          <router-link to="/auctions?category=Veículos&make=Honda" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Honda
          </router-link>
          <router-link to="/auctions?category=Veículos&make=Ford" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Ford
          </router-link>
          <router-link to="/auctions?category=Veículos&make=BMW" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            BMW
          </router-link>
          <router-link to="/auctions?category=Veículos&make=Mercedes-Benz" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Mercedes
          </router-link>
          <router-link to="/auctions?category=Veículos&make=Nissan" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Nissan
          </router-link>
          <router-link to="/auctions?category=Veículos&make=Hyundai" class="quick-cat-btn">
            <svg xmlns="http://www.w3.org/2000/svg" class="quick-cat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
            </svg>
            Hyundai
          </router-link>
        </div>
      </div>
    </section>

    <!-- Timed Auction Banner (GoBid Style) -->
    <section class="timed-auction-banner">
      <div class="container">
        <div class="timed-banner-content">
          <div class="timed-banner-text">
            <span class="timed-badge">
              <svg xmlns="http://www.w3.org/2000/svg" class="timed-badge-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              LEILÃO TEMPORIZADO
            </span>
            <h2 class="timed-banner-title">Veículos & Automóveis Leilão Online</h2>
            <p class="timed-banner-subtitle">Licite agora - os melhores preços garantidos!</p>
          </div>
          <router-link to="/auctions" class="btn btn-timed-bid">
            LICITAR AGORA
          </router-link>
        </div>
      </div>
    </section>

    <!-- Sell Section (Yellow Banner - GoBid Style) -->
    <section class="sell-section">
      <div class="container">
        <div class="sell-content">
          <div class="sell-text">
            <h2 class="sell-title">Venda o Seu Veículo</h2>
            <p class="sell-description">Traga o seu carro para uma filial Prime Auction para compra imediata ou venda online connosco. Rápido, fácil e seguro.</p>
            <div class="sell-buttons">
              <router-link to="/vender" class="btn btn-sell-primary">
                <svg xmlns="http://www.w3.org/2000/svg" class="sell-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Vender Online
              </router-link>
              <a href="#" class="btn btn-sell-secondary">
                <svg xmlns="http://www.w3.org/2000/svg" class="sell-btn-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Encontrar Filial
              </a>
            </div>
          </div>
          <div class="sell-features">
            <div class="sell-feature">
              <div class="sell-feature-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3>Rápido</h3>
              <p>Venda em poucos dias</p>
            </div>
            <div class="sell-feature">
              <div class="sell-feature-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3>Melhor Preço</h3>
              <p>Leilão competitivo</p>
            </div>
            <div class="sell-feature">
              <div class="sell-feature-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3>Seguro</h3>
              <p>Pagamento garantido</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Bring Your Car to Branch Section -->
    <section class="branch-section">
      <div class="container">
        <div class="branch-content">
          <div class="branch-text">
            <h2 class="branch-title">Traga o Seu Carro para uma Filial Prime Auction</h2>
            <p class="branch-description">Obtenha uma oferta em dinheiro imediata ou consigne o seu veículo para leilão. Avaliação profissional e processamento rápido.</p>
            <div class="branch-features">
              <div class="branch-feature-item">
                <div class="branch-feature-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h4>Múltiplas Localizações</h4>
                <p>Filiais convenientes em todo Moçambique</p>
              </div>
              <div class="branch-feature-item">
                <div class="branch-feature-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </div>
                <h4>Avaliação Gratuita</h4>
                <p>Avaliação profissional sem custo</p>
              </div>
              <div class="branch-feature-item">
                <div class="branch-feature-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h4>Dinheiro Imediato</h4>
                <p>Receba no local se aceitar</p>
              </div>
            </div>
            <router-link to="/vender" class="btn btn-branch-primary">
              Agendar Avaliação
            </router-link>
          </div>
          <div class="branch-image">
            <div class="branch-placeholder">
              <svg xmlns="http://www.w3.org/2000/svg" class="branch-car-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
              </svg>
              <p>Traga o Seu Veículo</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Partners Section -->
    <section class="partners-section">
      <div class="partners-marquee-wrapper">
        <div class="partners-marquee-track">
          <!-- Original set -->
          <div class="partners-marquee-group">
            <div v-for="partner in partnersList" :key="'a-' + partner._id" class="partner-logo" :title="partner.name">
              <a v-if="partner.website" :href="partner.website" target="_blank" rel="noopener noreferrer" class="partner-link">
                <img v-if="partner.logoUrl" :src="getThumbnailUrl(partner.logoUrl)" :alt="partner.name" class="partner-logo-img-dynamic" loading="lazy" decoding="async" />
                <span v-else class="logo-text">{{ partner.name }}</span>
              </a>
              <template v-else>
                <img v-if="partner.logoUrl" :src="getThumbnailUrl(partner.logoUrl)" :alt="partner.name" class="partner-logo-img-dynamic" loading="lazy" decoding="async" />
                <span v-else class="logo-text">{{ partner.name }}</span>
              </template>
              <span v-if="partner.description" class="logo-desc">{{ partner.description }}</span>
            </div>
          </div>
          <!-- Duplicate set for seamless loop -->
          <div class="partners-marquee-group" aria-hidden="true">
            <div v-for="partner in partnersList" :key="'b-' + partner._id" class="partner-logo" :title="partner.name">
              <a v-if="partner.website" :href="partner.website" target="_blank" rel="noopener noreferrer" class="partner-link">
                <img v-if="partner.logoUrl" :src="getThumbnailUrl(partner.logoUrl)" :alt="partner.name" class="partner-logo-img-dynamic" loading="lazy" decoding="async" />
                <span v-else class="logo-text">{{ partner.name }}</span>
              </a>
              <template v-else>
                <img v-if="partner.logoUrl" :src="getThumbnailUrl(partner.logoUrl)" :alt="partner.name" class="partner-logo-img-dynamic" loading="lazy" decoding="async" />
                <span v-else class="logo-text">{{ partner.name }}</span>
              </template>
              <span v-if="partner.description" class="logo-desc">{{ partner.description }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Horizontal Interactive Day Calendar Bar (Matches user reference) -->
    <section class="horizontal-calendar-section" id="day-calendar">
      <div class="container">
        <div class="calendar-bar-header">
          <div class="calendar-bar-title-group">
            <span class="calendar-bar-badge">
              <svg xmlns="http://www.w3.org/2000/svg" class="calendar-badge-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              PESQUISA POR DIA DE LEILÃO
            </span>
            <h3 class="calendar-bar-title">Calendário Semanal & Mensal</h3>
          </div>
          <div class="calendar-bar-actions">
            <button 
              v-if="selectedCalendarDate" 
              @click="selectedCalendarDate = null" 
              class="btn-reset-day-filter"
            >
              ✕ Ver Todos os Dias
            </button>
            <span class="month-label">{{ currentMonthYearLabel }}</span>
          </div>
        </div>

        <div class="calendar-strip-wrapper">
          <button @click="scrollCalendarLeft" class="cal-nav-arrow cal-nav-left" aria-label="Anterior">
            ◀
          </button>
          
          <div class="calendar-strip" ref="calendarStripRef">
            <div 
              v-for="day in calendarDays" 
              :key="day.dateKey" 
              class="cal-day-card" 
              :class="{ 
                'is-active': selectedCalendarDate === day.dateKey, 
                'is-today': day.isToday, 
                'has-auctions': day.count > 0 
              }"
              @click="selectCalendarDate(day.dateKey)"
              :title="`Filtrar leilões do dia ${day.dayNumber}`"
            >
              <div class="cal-day-num">{{ day.dayNumber }}</div>
              <div class="cal-day-name">{{ day.dayName }}</div>
              <div v-if="day.count > 0" class="cal-day-badge">{{ day.count }}</div>
            </div>
          </div>

          <button @click="scrollCalendarRight" class="cal-nav-arrow cal-nav-right" aria-label="Seguinte">
            ▶
          </button>
        </div>

        <!-- Active Filter Indicator Banner -->
        <div v-if="selectedCalendarDate" class="selected-day-banner animate-fade-in" style="margin-top: 1rem; display: flex; align-items: center; justify-content: space-between; background: #e0f2fe; padding: 1rem; border-left: 4px solid #0284c7; border-radius: 8px;">
          <span>
            📌 A filtrar leilões para o dia <strong>{{ formatSelectedDayLabel(selectedCalendarDate) }}</strong> 
            ({{ filteredLiveEvents.length + filteredFeaturedAuctions.length + filteredUpcomingAuctions.length }} encontrado(s))
          </span>
          <button @click="selectedCalendarDate = null" style="background: #0284c7; color: white; border: none; padding: 0.3rem 0.75rem; border-radius: 6px; font-size: 0.78rem; font-weight: 700; cursor: pointer;">
            Limpar Filtro
          </button>
        </div>
      </div>
    </section>

    <!-- Live Auctions Section (Leilões ao Vivo) -->
    <section class="live-events-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title-premium">
            <svg xmlns="http://www.w3.org/2000/svg" class="section-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
            </svg>
            Junte-se aos Nossos Leilões ao Vivo
          </h2>
          <router-link to="/auctions" class="view-all-link">Ver todos</router-link>
        </div>
        
        <div v-if="loadingAuctions" class="loading-placeholder">
          <div class="loading-spinner"></div>
          <p>A carregar leilões ao vivo...</p>
        </div>
        
        <div v-else-if="liveEvents.length === 0" class="premium-empty-state">
          <div class="empty-state-glow"></div>
          <div class="empty-state-inner">
            <div class="empty-icon-pulse">
              <span class="icon-pulse-shadow" style="background-color: rgba(239, 68, 68, 0.15);"></span>
              <svg xmlns="http://www.w3.org/2000/svg" class="icon-pulse-core" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h3 class="empty-title">Sem Leilões ao Vivo</h3>
            <p class="empty-text">De momento, não existem eventos a decorrer em direto. Espreite os leilões agendados ou explore o catálogo geral.</p>
            <div class="empty-actions">
              <router-link to="/auctions" class="btn btn-empty-action">Ver Catálogo Geral</router-link>
              <a href="#upcoming-auctions" class="btn btn-empty-action-outline">Ver Próximos Leilões</a>
            </div>
          </div>
        </div>
        
        <div v-else class="live-events-scroll-container">
          <div class="live-events-scroll">
            <div 
              v-for="event in filteredLiveEvents" 
              :key="event.id" 
              class="event-card"
            >
              <!-- Event Header Date -->
              <div class="event-card-header">
                <span>{{ event.dateText }}</span>
              </div>
              
              <!-- Event Body -->
              <div class="event-card-body">
                <div class="event-img-container" @click="goToAuction(event.id)" style="cursor: pointer;">
                  <img :src="event.image" alt="Imagem do Evento" class="event-img" loading="lazy" decoding="async" />
                </div>
                
                <div class="event-details">
                  <h4 class="event-card-title" @click="goToAuction(event.id)">{{ event.title }}</h4>
                  <div class="detail-item">
                    <svg xmlns="http://www.w3.org/2000/svg" class="detail-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 19V9a7 7 0 0114 0v10" />
                    </svg>
                    <span class="detail-text"><strong>{{ event.lots }}</strong> Lotes</span>
                  </div>
                  <div class="detail-item">
                    <svg xmlns="http://www.w3.org/2000/svg" class="detail-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span class="detail-text">{{ event.location }}</span>
                  </div>
                  <div class="detail-item">
                    <svg xmlns="http://www.w3.org/2000/svg" class="detail-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span class="detail-text">{{ event.code }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-icon">
                      <svg xmlns="http://www.w3.org/2000/svg" class="detail-icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                    </span>
                    <span class="detail-text">{{ event.type }}</span>
                  </div>
                  
                  <div v-if="event.badge" class="event-custom-badge">
                    {{ event.badge }}
                  </div>
                </div>
              </div>
              
              <!-- Event Footer Buttons -->
              <div class="event-card-footer">
                <router-link :to="'/auction/' + event.id" class="btn btn-event-outline">Catálogo</router-link>
                <router-link :to="'/auction/' + event.id" class="btn btn-event-solid">Entrar no Leilão</router-link>
              </div>
              <div v-if="event.hasPreBid" class="event-prebid-note">
                Pré-licitação aberta. Faça o seu lance agora.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Daily Timed Auctions Section -->
    <section class="featured-sales-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title-premium">
            <svg xmlns="http://www.w3.org/2000/svg" class="section-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Leilões Temporizados Diários
          </h2>
          <router-link to="/auctions" class="view-all-link">Ver todos</router-link>
        </div>

        <div v-if="loadingAuctions" class="loading-placeholder">
          <div class="loading-spinner"></div>
          <p>A carregar destaques...</p>
        </div>
        
        <div v-else-if="featuredAuctions.length === 0" class="premium-empty-state">
          <div class="empty-state-glow"></div>
          <div class="empty-state-inner">

            <h3 class="empty-title">Sem Destaques de Momento</h3>
            <p class="empty-text">Estamos a selecionar os melhores artigos e veículos para apresentar nesta secção. Volte brevemente!</p>
            <div class="empty-actions">
              <router-link to="/vender" class="btn btn-empty-action">Propor o Seu Artigo</router-link>
            </div>
          </div>
        </div>

        <div v-else class="sales-grid">
          <div 
            v-for="auction in filteredFeaturedAuctions" 
            :key="auction._id"
            class="sales-card"
            @click="goToAuction(auction._id)"
          >
            <div class="sales-card-img-wrapper">
              <img :src="getCardImageUrl(auction.imageUrl)" :alt="auction.title" class="sales-card-img" loading="lazy" decoding="async" />
              
              <!-- M-Pesa Badge Tag Overlay -->
              <div class="card-mpesa-tag">
                <img src="/mpesa-logo.png" alt="M-Pesa" class="card-mpesa-icon" />
                <span>M-Pesa</span>
              </div>

              <!-- Badges Overlay -->
              <div class="badge-overlay-container">
                <span class="badge-item date-badge">
                  <svg xmlns="http://www.w3.org/2000/svg" class="badge-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {{ formatBadgeDate(auction.endTime) }}
                </span>
                <span class="badge-item bid-badge">
                  <svg xmlns="http://www.w3.org/2000/svg" class="badge-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  {{ auction.bids?.length || 0 }}
                </span>
                <button
                  @click.stop="toggleLike(auction._id)"
                  class="badge-item heart-badge"
                  :class="{ liked: isLiked(auction._id) }"
                  aria-label="Gostar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="heart-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  {{ getLikesCount(auction._id) }}
                </button>
              </div>
            </div>

            <div class="sales-card-info">
              <h3 class="sales-car-title">{{ auction.title }}</h3>
              <div class="sales-price-row">
                <span class="sales-price-label">Lance Actual</span>
                <span class="sales-price-val">{{ formatCurrency(auction.currentPrice) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Upcoming Auctions Section (Leilões por Vir / Próximos Leilões) -->
    <section class="upcoming-auctions-section" id="upcoming-auctions">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title-premium">Leilões por Vir</h2>
          <router-link to="/auctions?status=upcoming" class="view-all-link">Ver todos</router-link>
        </div>

        <div v-if="loadingAuctions" class="loading-placeholder">
          <div class="loading-spinner"></div>
          <p>A carregar leilões por vir...</p>
        </div>
        
        <div v-else-if="upcomingAuctions.length === 0" class="premium-empty-state">
          <div class="empty-state-glow"></div>
          <div class="empty-state-inner">
            <h3 class="empty-title">Sem Leilões</h3>
            <p class="empty-text">Acompanhe o calendário para novidades!</p>
            <div class="empty-actions">
              <router-link to="/calendario" class="btn btn-empty-action">Ver Calendário</router-link>
            </div>
          </div>
        </div>

        <div v-else class="upcoming-scroll-container">
          <div class="upcoming-scroll">
            <div 
              v-for="auction in filteredUpcomingAuctions" 
              :key="auction._id"
              class="upcoming-card"
              @click="goToAuction(auction._id)"
              style="cursor: pointer;"
            >
              <div class="upcoming-img-wrapper">
                <img :src="getCardImageUrl(auction.imageUrl)" :alt="auction.title" class="upcoming-img" loading="lazy" decoding="async" />
                <span class="upcoming-badge-time">⏱️ Começa em: {{ getCountdownText(auction.startTime) }}</span>
              </div>
              <div class="upcoming-info">
                <span class="upcoming-category">{{ auction.category }}</span>
                <h3 class="upcoming-title">{{ auction.title }}</h3>
                <div class="upcoming-price-row">
                  <span class="upcoming-price-label">Preço Inicial</span>
                  <span class="upcoming-price-val">{{ formatCurrency(auction.startingPrice) }}</span>
                </div>
              </div>
              <div class="upcoming-footer">
                <button class="btn btn-upcoming-detail">Ver Detalhes</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- What others are interested in Section -->
    <section class="interests-section">
      <div class="container">
        <h2 class="section-title-premium">
          <svg xmlns="http://www.w3.org/2000/svg" class="section-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          O que outros estão interessados...
        </h2>
        
        <div v-if="loadingAuctions" class="loading-placeholder">
          <div class="loading-spinner"></div>
          <p>A carregar mais procurados...</p>
        </div>
        
        <div v-else-if="comingSoonItems.length === 0" class="empty-state-card" style="text-align: center; padding: 3rem 1.5rem; background: white; border-radius: 12px; border: 1px solid #e5e7eb;">
          <p>Nenhum leilão em destaque no momento.</p>
        </div>
        
        <div v-else class="interests-grid">
          <div 
            v-for="item in comingSoonItems" 
            :key="item._id"
            class="interest-card"
            @click="goToAuction(item._id)"
            style="cursor: pointer;"
          >
            <div class="interest-img-wrapper">
              <img :src="getCardImageUrl(item.imageUrl)" :alt="item.title" class="interest-img" loading="lazy" decoding="async" />
              <span class="coming-soon-badge" style="background-color: #e31b23;">
                <svg xmlns="http://www.w3.org/2000/svg" class="badge-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
                </svg>
                Popular
              </span>
              
              <button 
                @click.stop="toggleLike(item._id)" 
                class="interest-heart-btn"
                :class="{ liked: isLiked(item._id) }"
                aria-label="Gostar"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <span>{{ getLikesCount(item._id) }}</span>
              </button>
            </div>
            
            <div class="interest-info">
              <h3 class="interest-title">{{ item.title }}</h3>
              <p class="interest-sub">
                <svg xmlns="http://www.w3.org/2000/svg" class="interest-icon-inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                {{ item.bids?.length || 0 }} Lances &bull; Lance Atual: <strong>{{ formatCurrency(item.currentPrice) }}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>




    <!-- Newsletter Section (Green GoBid Style) -->
    <section class="newsletter-section">
      <div class="newsletter-container">
        <h2 class="newsletter-title">
          <svg xmlns="http://www.w3.org/2000/svg" class="newsletter-title-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          Subscreva, receba notificações
        </h2>
        <p class="newsletter-subtitle">Seja notificado sobre novos leilões e ofertas exclusivas</p>
        <form @submit.prevent="handleNewsletterSubscribe" class="newsletter-form">
          <div class="newsletter-input-group">
            <input
              type="email"
              v-model="newsletterEmail"
              placeholder="Digite o seu melhor e-mail..."
              class="newsletter-input"
              required
              :disabled="subscribingNewsletter"
            />
            <button type="submit" class="btn btn-newsletter-submit" :disabled="subscribingNewsletter">
              <span v-if="subscribingNewsletter" class="spinner-inline"></span>
              {{ subscribingNewsletter ? 'A processar...' : 'Subscrever Grátis' }}
            </button>
          </div>
          <p class="newsletter-disclaimer">
            <svg xmlns="http://www.w3.org/2000/svg" class="newsletter-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px; vertical-align: middle; margin-right: 4px;">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Respeitamos a sua privacidade. Sem spam, pode cancelar a qualquer momento.
          </p>
        </form>
      </div>
    </section>


  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useToastStore } from '../stores/toastStore';
import { useAuthStore } from '../stores/authStore';
import { getCardImageUrl, getThumbnailUrl, getBannerImageUrl, optimizeImageUrl } from '../utils/imageOptimizer';

const router = useRouter();
const toastStore = useToastStore();
const authStore = useAuthStore();

const showWelcomeCard = ref(false);
let welcomeTimeoutId = null;
const particleCanvasRef = ref(null);
let animationFrameId = null;
let particles = [];
let mousePos = { x: -1000, y: -1000, active: false };

const handleMouseMove = (e) => {
  mousePos.x = e.clientX;
  mousePos.y = e.clientY;
  mousePos.active = true;
};

const initAntigravityParticles = () => {
  const canvas = particleCanvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(dpr, dpr);

  particles = [];
  // Antigravity palette: royal blues, cyan, vibrant purple/indigo, subtle gold/amber
  const colors = [
    '#2563eb', // Royal Blue
    '#3b82f6', // Light Blue
    '#06b6d4', // Cyan
    '#6366f1', // Indigo
    '#8b5cf6', // Violet
    '#f59e0b', // Amber highlight
    '#ec4899'  // Pink/magenta accent
  ];

  const cols = Math.floor(width / 34);
  const rows = Math.floor(height / 28);
  const centerX = width / 2;
  const centerY = height / 2;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      // Base grid position with organic scatter
      const baseX = (i + 0.5) * (width / cols) + (Math.random() - 0.5) * 12;
      const baseY = (j + 0.5) * (height / rows) + (Math.random() - 0.5) * 12;

      // Calculate distance from center to give an orbital/spherical Antigravity dispersion feel
      const dx = baseX - centerX;
      const dy = baseY - centerY;
      const distFromCenter = Math.sqrt(dx * dx + dy * dy);

      particles.push({
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        vx: 0,
        vy: 0,
        size: Math.random() * 2.8 + 1.8,
        length: Math.random() * 5 + 4, // dashes/pills like Antigravity logo
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.55 + 0.35,
        angle: Math.atan2(dy, dx),
        phase: Math.random() * Math.PI * 2,
        speed: 0.0018 + Math.random() * 0.0012,
        distFromCenter
      });
    }
  }

  let time = 0;

  const render = () => {
    if (!showWelcomeCard.value) return;
    time += 1;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Multi-frequency undulating wave movement
      const waveX = Math.sin(time * p.speed * 18 + p.phase + p.baseY * 0.006) * 14;
      const waveY = Math.cos(time * p.speed * 15 + p.phase + p.baseX * 0.006) * 12;

      let targetX = p.baseX + waveX;
      let targetY = p.baseY + waveY;

      // Mouse repulsion and vortex interaction
      if (mousePos.active) {
        const mdx = targetX - mousePos.x;
        const mdy = targetY - mousePos.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        const maxDist = 180;

        if (mdist < maxDist && mdist > 0) {
          const force = (1 - mdist / maxDist) * 55;
          targetX += (mdx / mdist) * force;
          targetY += (mdy / mdist) * force;
        }
      }

      // Smooth interpolation
      p.x += (targetX - p.x) * 0.12;
      p.y += (targetY - p.y) * 0.12;

      // Dynamic orientation towards center curve or flow
      const currentAngle = p.angle + Math.sin(time * 0.02 + p.phase) * 0.4;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(currentAngle);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      // Draw rounded dashes/capsules (the signature Antigravity particle look)
      ctx.beginPath();
      ctx.roundRect(-p.length / 2, -p.size / 2, p.length, p.size, p.size / 2);
      ctx.fill();
      ctx.restore();
    }

    animationFrameId = requestAnimationFrame(render);
  };

  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(render);
};

const openWelcomeExperience = async () => {
  showWelcomeCard.value = true;
  await nextTick();
  initAntigravityParticles();
};

const closeWelcomeCard = () => {
  showWelcomeCard.value = false;
  if (welcomeTimeoutId) clearTimeout(welcomeTimeoutId);
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
};

const newsletterEmail = ref('');
const subscribingNewsletter = ref(false);

const handleNewsletterSubscribe = async () => {
  if (!newsletterEmail.value.trim()) return;
  subscribingNewsletter.value = true;
  try {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    const res = await axios.post(`${apiUrl}/api/newsletter/subscribe`, {
      email: newsletterEmail.value.trim()
    });
    if (res.data && res.data.success) {
      toastStore.add('Subscrição efetuada com sucesso! Obrigado.', 'success');
      newsletterEmail.value = '';
    }
  } catch (err) {
    console.error('Failed to subscribe newsletter:', err);
    const msg = err.response?.data?.error || 'Ocorreu um erro ao efetuar a subscrição. Por favor, tente novamente.';
    toastStore.add(msg, 'error');
  } finally {
    subscribingNewsletter.value = false;
  }
};

// Homepage customizable settings
const heroTitle = ref('Prime Auctions');
const heroSubtitle = ref('Leilões Exclusivos. Preços Competitivos. Totalmente Online.');
// Fallback image used only when no banners are configured in Admin
const heroImage = ref('');
const heroImageUrls = ref([]);
const heroMobileImageUrls = ref([]);

// Partners list and settings
const partners = ref([]);

const partnersList = computed(() => {
  return partners.value;
});

// Search state
const searchQuery = ref('');

// Vehicle quick filters
const quickFilters = ref({
  make: '',
  year: '',
  priceRange: ''
});

const popularMakes = [
  'Toyota',
  'Volkswagen',
  'Honda',
  'Ford',
  'BMW',
  'Mercedes-Benz',
  'Nissan',
  'Hyundai',
  'Kia',
  'Renault'
];

const hasQuickFilters = computed(() => {
  return quickFilters.value.make || quickFilters.value.year || quickFilters.value.priceRange;
});

const applyQuickFilters = () => {
  const query = { category: 'Veículos' };
  
  if (quickFilters.value.make) {
    query.make = quickFilters.value.make;
  }
  
  if (quickFilters.value.year) {
    if (quickFilters.value.year === 'older') {
      query.yearMax = '2017';
    } else {
      query.year = quickFilters.value.year;
    }
  }
  
  if (quickFilters.value.priceRange) {
    if (quickFilters.value.priceRange === '2000000+') {
      query.minPrice = '2000000';
    } else {
      const [min, max] = quickFilters.value.priceRange.split('-');
      query.minPrice = min;
      query.maxPrice = max;
    }
  }
  
  router.push({ path: '/auctions', query });
};

const clearQuickFilters = () => {
  quickFilters.value = {
    make: '',
    year: '',
    priceRange: ''
  };
  router.push({ path: '/auctions', query: { category: 'Veículos' } });
};

// Dynamic auctions
const featuredAuctions = ref([]);
const loadingAuctions = ref(true);

// Likes management (simulated per browser storage/session)
const likedAuctions = ref({});
const localLikesCount = ref({});

// Navigation slide control
const activeIndex = ref(0);
let intervalId = null;
const isMobileViewport = ref(window.innerWidth <= 768);

const onResize = () => {
  isMobileViewport.value = window.innerWidth <= 768;
  restartSlideshow();
};

const scrollDown = () => {
  const target = document.getElementById('search-section');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
  }
};

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push(`/auctions?search=${encodeURIComponent(searchQuery.value.trim())}`);
  } else {
    router.push('/auctions');
  }
};

const goToAuction = (id) => {
  router.push(`/auction/${id}`);
};

const formatCurrency = (value) => {
  if (value === undefined || value === null) return '0,00 MZN';
  const formatted = new Intl.NumberFormat('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  return `${formatted} MZN`;
};

const formatBadgeDate = (dateString) => {
  const date = new Date(dateString);
  const options = { weekday: 'short', day: 'numeric', month: 'short' };
  let formatted = date.toLocaleDateString('pt-PT', options);
  return formatted.replace(/\b[a-z]/g, char => char.toUpperCase()).replace(' De ', ' ');
};

const formatNumber = (value) => {
  if (value === undefined || value === null) return '0';
  return new Intl.NumberFormat('pt-MZ').format(value);
};

// Hero Entrance Observer Logic
const heroTitleRef = ref(null);
const isHeroInView = ref(false);
let heroObserver = null;

// --- Horizontal Day Calendar Strip Logic ---
const selectedCalendarDate = ref(null);
const calendarStripRef = ref(null);
const allActiveAuctionsRaw = ref([]);

const getLocalDateKey = (d) => {
  if (!d) return null;
  const date = new Date(d);
  if (isNaN(date.getTime())) return null;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const currentMonthYearLabel = computed(() => {
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const today = new Date();
  return `${monthNames[today.getMonth()]} ${today.getFullYear()}`;
});

const formatSelectedDayLabel = (dateKey) => {
  if (!dateKey) return '';
  const parts = dateKey.split('-');
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const calendarDays = computed(() => {
  const days = [];
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dayNamesShort = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  // Combine ALL active and upcoming auctions for accurate day counts
  const allAuctions = [...allActiveAuctionsRaw.value, ...upcomingAuctions.value];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month, d);
    const dateKey = getLocalDateKey(dateObj);
    const dayName = dayNamesShort[dateObj.getDay()];
    const dayNumber = String(d).padStart(2, '0');
    const isToday = dateObj.toDateString() === today.toDateString();

    const count = allAuctions.filter(a => {
      const startKey = getLocalDateKey(a.startTime);
      const endKey = getLocalDateKey(a.endTime);
      return startKey === dateKey || endKey === dateKey;
    }).length;

    days.push({
      dateKey,
      dayNumber,
      dayName,
      isToday,
      count
    });
  }
  
  return days;
});

const filteredLiveEvents = computed(() => {
  if (!selectedCalendarDate.value) return liveEvents.value;
  return liveEvents.value.filter(e => {
    const endKey = getLocalDateKey(e.endTime || e.dateObj);
    const startKey = getLocalDateKey(e.startTime);
    return endKey === selectedCalendarDate.value || startKey === selectedCalendarDate.value;
  });
});

const filteredFeaturedAuctions = computed(() => {
  if (!selectedCalendarDate.value) return featuredAuctions.value;
  return featuredAuctions.value.filter(a => {
    const endKey = getLocalDateKey(a.endTime);
    const startKey = getLocalDateKey(a.startTime);
    return endKey === selectedCalendarDate.value || startKey === selectedCalendarDate.value;
  });
});

const filteredUpcomingAuctions = computed(() => {
  if (!selectedCalendarDate.value) return upcomingAuctions.value;
  return upcomingAuctions.value.filter(a => {
    const endKey = getLocalDateKey(a.endTime);
    const startKey = getLocalDateKey(a.startTime);
    return endKey === selectedCalendarDate.value || startKey === selectedCalendarDate.value;
  });
});

const selectCalendarDate = (dateKey) => {
  if (selectedCalendarDate.value === dateKey) {
    selectedCalendarDate.value = null;
  } else {
    selectedCalendarDate.value = dateKey;
  }
};

const scrollCalendarLeft = () => {
  if (calendarStripRef.value) {
    calendarStripRef.value.scrollBy({ left: -240, behavior: 'smooth' });
  }
};

const scrollCalendarRight = () => {
  if (calendarStripRef.value) {
    calendarStripRef.value.scrollBy({ left: 240, behavior: 'smooth' });
  }
};

// --- Countdown timer logic ---
const now = ref(new Date());
let countdownInterval = null;

const getCountdownText = (targetDateString) => {
  if (!targetDateString) return '';
  const diff = new Date(targetDateString).getTime() - now.value.getTime();
  if (diff <= 0) return 'Começou!';
  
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

// Hero Slideshow
const heroImagesList = computed(() => {
  if (isMobileViewport.value && heroMobileImageUrls.value.length > 0) {
    return heroMobileImageUrls.value;
  }
  if (heroImageUrls.value.length > 0) {
    return heroImageUrls.value;
  }
  return heroImage.value ? [heroImage.value] : [];
});

const restartSlideshow = () => {
  if (intervalId) clearInterval(intervalId);
  activeIndex.value = 0;
  if (heroImagesList.value.length > 1) {
    intervalId = setInterval(() => {
      activeIndex.value = (activeIndex.value + 1) % heroImagesList.value.length;
    }, 5000);
  }
};

const userWatchlist = ref([]);

const fetchWatchlist = async () => {
  if (!authStore.isAuthenticated) return;
  try {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    const res = await axios.get(`${apiUrl}/api/users/watchlist`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    userWatchlist.value = res.data.data.map(item => item._id || item.id);
  } catch (err) {
    console.error('Failed to fetch user watchlist:', err);
  }
};

const isLiked = (id) => {
  return userWatchlist.value.includes(id);
};

const getLikesCount = (id) => {
  const auctionItem = featuredAuctions.value.find(a => a._id === id) || comingSoonItems.value.find(a => a._id === id);
  if (auctionItem && auctionItem.likesCount !== undefined) {
    return auctionItem.likesCount;
  }
  
  if (localLikesCount.value[id] === undefined) {
    const hex = id.substring(id.length - 4);
    const numeric = parseInt(hex, 16) || 0;
    localLikesCount.value[id] = (numeric % 15) + 2;
  }
  return localLikesCount.value[id];
};

const toggleLike = async (id) => {
  if (!authStore.isAuthenticated) {
    toastStore.add('Por favor, faça login para adicionar aos favoritos.', 'warning');
    router.push('/login');
    return;
  }
  
  try {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    const res = await axios.post(`${apiUrl}/api/users/watchlist/${id}`, {}, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    if (res.data && res.data.success) {
      if (res.data.isAdded) {
        userWatchlist.value.push(id);
        toastStore.add('Adicionado aos favoritos!', 'success');
      } else {
        userWatchlist.value = userWatchlist.value.filter(item => item !== id);
        toastStore.add('Removido dos favoritos.', 'success');
      }
      
      const updateItem = (item) => {
        if (item._id === id) {
          item.likesCount = res.data.count;
        }
      };
      featuredAuctions.value.forEach(updateItem);
      comingSoonItems.value.forEach(updateItem);
    }
  } catch (err) {
    console.error('Failed to toggle watchlist:', err);
    toastStore.add('Erro ao atualizar favoritos.', 'error');
  }
};

const liveEvents = ref([]);
const comingSoonItems = ref([]);
const upcomingAuctions = ref([]);

// Fetch Active Auctions
const fetchActiveAuctions = async () => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    const headers = {};
    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`;
    }
    
    console.log('📡 Fetching active auctions...');
    const res = await axios.get(`${apiUrl}/api/auctions?status=active`, { headers });
    
    if (res.data && res.data.success) {
      const activeData = res.data.data || [];
      console.log('✅ Active auctions:', activeData.length);
      
      allActiveAuctionsRaw.value = activeData;
      featuredAuctions.value = activeData.slice(0, 4);

      // Map to event structure
      liveEvents.value = activeData.map((auction) => {
        const date = new Date(auction.endTime);
        const dayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
        const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        const dateText = `${dayNames[date.getDay()]}, ${date.getDate()} ${monthNames[date.getMonth()]} — ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        
        return {
          id: auction._id,
          title: auction.title,
          dateText: dateText,
          dateObj: date,
          startTime: auction.startTime,
          endTime: auction.endTime,
          image: getCardImageUrl(auction.imageUrl),
          lots: auction.images?.length || 1,
          location: 'Nacional',
          code: `Lote #${auction._id.substring(auction._id.length - 4).toUpperCase()}`,
          type: 'Apenas Online',
          hasPreBid: auction.bids && auction.bids.length > 0,
          badge: auction.startingPrice > 500000 ? 'Veículo Premium' : ''
        };
      });
    }
  } catch (err) {
    console.error('Error fetching active auctions:', err);
    toastStore.add('Erro ao carregar leilões ativos.', 'error');
  }
};

// Fetch Upcoming Auctions
const fetchUpcomingAuctions = async () => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    const headers = {};
    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`;
    }
    
    console.log('📡 Fetching upcoming auctions...');
    const res = await axios.get(`${apiUrl}/api/auctions?status=upcoming`, { headers });
    
    if (res.data && res.data.success) {
      const upcomingData = res.data.data || [];
      console.log('✅ Upcoming auctions:', upcomingData.length);
      
      upcomingAuctions.value = upcomingData;

      // Populate "Mais Procurados" with top upcoming auctions
      comingSoonItems.value = upcomingData.slice(0, 6);
    }
  } catch (err) {
    console.error('Error fetching upcoming auctions:', err);
  }
};

// Fetch partners from backend
const fetchPartners = async () => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    const res = await axios.get(`${apiUrl}/api/partners`);
    partners.value = res.data;
  } catch (err) {
    console.error('Error fetching partners:', err);
    partners.value = [];
  }
};

// Fetch hero banners from settings API
const fetchHeroBanners = async () => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    // 1. Check homepage settings (configured via Admin Dashboard)
    const homeRes = await axios.get(`${apiUrl}/api/settings/homepage`).catch(() => null);
    if (homeRes?.data?.success && homeRes.data.data) {
      const data = homeRes.data.data;
      if (data.heroTitle) heroTitle.value = data.heroTitle;
      if (data.heroSubtitle) heroSubtitle.value = data.heroSubtitle;
      if (data.heroImageUrls && data.heroImageUrls.length > 0) {
        heroImageUrls.value = data.heroImageUrls;
      } else if (data.heroImageUrl) {
        heroImageUrls.value = [data.heroImageUrl];
      }
      if (data.heroMobileImageUrls && data.heroMobileImageUrls.length > 0) {
        heroMobileImageUrls.value = data.heroMobileImageUrls;
      }
      if (heroImageUrls.value.length > 0) {
        restartSlideshow();
        return;
      }
    }

    // 2. Fallback to /api/settings/heroBanners
    const res = await axios.get(`${apiUrl}/api/settings/heroBanners`).catch(() => null);
    if (res?.data?.success && res.data.data) {
      const data = res.data.data;
      if (data.urls && data.urls.length > 0) {
        heroImageUrls.value = data.urls;
      }
      if (data.mobileUrls && data.mobileUrls.length > 0) {
        heroMobileImageUrls.value = data.mobileUrls;
      }
      if (heroImageUrls.value.length > 0) {
        restartSlideshow();
      }
    }
  } catch (err) {
    // No banners configured yet — uses fallback heroImage
    console.info('No hero banners configured, using default.');
  }
};

// 🔧 FAST LOADING: Prioritize auction queries so cards display instantly
onMounted(async () => {
  console.log('🚀 Home component mounted');
  
  // 1. Fetch auction data immediately to unblock view
  Promise.all([
    fetchActiveAuctions(),
    fetchUpcomingAuctions()
  ]).finally(() => {
    loadingAuctions.value = false;
  });

  // 2. Fetch auxiliary data in parallel without blocking main auction cards
  fetchWatchlist();
  fetchPartners();
  fetchHeroBanners();

  // Start countdown timer
  countdownInterval = setInterval(() => {
    now.value = new Date();
  }, 1000);

  // Start slideshow
  restartSlideshow();

  // Add resize listener
  window.addEventListener('resize', onResize);

  // Welcome experience setup
  welcomeTimeoutId = setTimeout(() => {
    openWelcomeExperience();
  }, 1000);
});

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
  if (countdownInterval) clearInterval(countdownInterval);
  window.removeEventListener('resize', onResize);
  if (welcomeTimeoutId) clearTimeout(welcomeTimeoutId);
});
</script>

<style scoped>
.home-container {
  width: 100%;
}

/* ─── Hero (GoBid Style Black Banner) ─── */
.hero-section {
  height: 100svh;
  min-height: 600px;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: clamp(100px, 18vh, 160px) 1.5rem clamp(40px, 6vh, 80px);
  position: relative;
  overflow: hidden;
  background-color: var(--gobid-black);
}

.hero-bg-slides {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.hero-bg-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  opacity: 0;
  transition: opacity 1.5s ease-in-out;
}

.hero-bg-slide.active {
  opacity: 1;
}

.hero-eyebrow {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: rgba(255,255,255,0.75);
  margin-bottom: 1rem;
}

.hero-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  padding: 0.4rem 1rem;
  border-radius: 99px;
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  margin-bottom: 1.2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

.pulse-green-dot {
  width: 8px;
  height: 8px;
  background-color: var(--gobid-green);
  border-radius: 50%;
  box-shadow: 0 0 0 0 rgba(0, 166, 81, 0.7);
  animation: pulse-green 1.8s infinite;
}

@keyframes pulse-green {
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(0, 166, 81, 0.7);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 10px rgba(0, 166, 81, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(0, 166, 81, 0);
  }
}

.hero-mpesa-mini-logo {
  height: 18px;
  width: auto;
  object-fit: contain;
  border-radius: 3px;
  background: white;
  padding: 1px 4px;
}

.hero-content {
  text-align: center;
}

.hero-title {
  font-size: clamp(2.5rem, 8vw, 5.5rem);
  font-weight: 800;
  margin-bottom: 1rem;
  letter-spacing: -1.5px;
  color: #ffffff;
  line-height: 1.08;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.hero-title-glowing {
  background: linear-gradient(135deg, #ffffff 0%, #00a651 25%, #ffffff 50%, #00ff88 75%, #ffffff 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  opacity: 0;
  transform: translateY(45px) scale(0.92);
  filter: blur(12px);
  transition: opacity 1.1s cubic-bezier(0.16, 1, 0.3, 1),
              transform 1.1s cubic-bezier(0.16, 1, 0.3, 1),
              filter 1.1s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity, filter;
  text-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
}

.hero-title-glowing.in-view {
  opacity: 1;
  transform: translateY(0) scale(1);
  filter: blur(0);
  animation: metallicShimmer 6s linear infinite;
}

@keyframes metallicShimmer {
  0% {
    background-position: 0% center;
  }
  50% {
    background-position: 100% center;
  }
  100% {
    background-position: 0% center;
  }
}

.hero-subtitle {
  font-size: clamp(0.95rem, 2.5vw, 1.2rem);
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
  max-width: 540px;
  margin: 0 auto 1.5rem;
  line-height: 1.6;
}

/* Floating Ribbon Bar */
.hero-floating-ribbon {
  position: relative;
  z-index: 3;
  margin-top: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.85rem 1.75rem;
  border-radius: 99px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  max-width: 92%;
  width: auto;
}

@media (max-width: 768px) {
  .hero-floating-ribbon {
    display: none;
  }
}

.ribbon-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.ribbon-icon {
  width: 20px;
  height: 20px;
  stroke-width: 2;
}

.ribbon-text {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.ribbon-text strong {
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 700;
}

.ribbon-text span {
  color: #94a3b8;
  font-size: 0.72rem;
}

.ribbon-divider {
  width: 1px;
  height: 28px;
  background: rgba(255, 255, 255, 0.2);
}

.hero-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
  max-width: 560px;
}

.hero-btn {
  min-width: 200px;
  flex: 1;
  padding: 0.875rem 1.5rem;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
  max-width: 260px;
  cursor: pointer;
}

.btn-primary.hero-btn {
  background-color: var(--gobid-green);
  color: white;
}
.btn-primary.hero-btn:hover {
  background-color: #008c44;
}

.btn-secondary.hero-btn {
  background-color: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #ffffff;
  border: 1px solid rgba(255,255,255,0.4);
}
.btn-secondary.hero-btn:hover {
  background-color: rgba(255, 255, 255, 0.28);
}

.down-arrow {
  position: absolute;
  bottom: clamp(20px, 4vh, 40px);
  left: 50%;
  transform: translateX(-50%);
  animation: bounce 2.5s ease-in-out infinite;
  color: rgba(255,255,255,0.7);
  cursor: pointer;
  padding: 0.5rem;
}

@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-10px); }
}

/* ─── Search Section (Green Banner - GoBid Style) ─── */
.search-section {
  background-color: var(--gobid-green);
  padding: 2.5rem 1.5rem;
  color: white;
  text-align: left;
}

/* ─── Timed Auction Banner (GoBid Style) ─── */
.timed-auction-banner {
  background-color: #000000;
  padding: 2rem 1.5rem;
  color: white;
  border-bottom: 3px solid var(--gobid-yellow);
}

.timed-banner-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.timed-banner-text {
  flex: 1;
}

.timed-badge {
  display: inline-block;
  background-color: var(--gobid-yellow);
  color: #000000;
  padding: 0.4rem 1rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.75rem;
}

.timed-banner-title {
  font-size: 1.75rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  color: #ffffff;
  line-height: 1.2;
}

.timed-banner-subtitle {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 0;
}

.btn-timed-bid {
  background-color: var(--gobid-green);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-weight: 700;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.btn-timed-bid:hover {
  background-color: #008c44;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 166, 81, 0.4);
}

@media (max-width: 768px) {
  .timed-banner-content {
    flex-direction: column;
    text-align: center;
  }

  .timed-banner-title {
    font-size: 1.25rem;
  }

  .btn-timed-bid {
    width: 100%;
  }
}

/* ─── Sell Section (Yellow Banner - GoBid Style) ─── */
.sell-section {
  background-color: var(--gobid-yellow);
  padding: 3rem 1.5rem;
  color: #171a20;
}

.sell-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 3rem;
  max-width: 1200px;
  margin: 0 auto;
}

.sell-text {
  flex: 1;
}

.sell-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: #171a20;
}

.sell-description {
  font-size: 1.1rem;
  margin-bottom: 2rem;
  color: #4a4a4a;
  line-height: 1.6;
}

.sell-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-sell-primary {
  background-color: var(--gobid-black);
  color: white;
  border: none;
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.btn-sell-primary:hover {
  background-color: #333;
  transform: translateY(-2px);
}

.btn-sell-secondary {
  background-color: transparent;
  color: var(--gobid-black);
  border: 2px solid var(--gobid-black);
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.btn-sell-secondary:hover {
  background-color: var(--gobid-black);
  color: white;
}

.sell-btn-icon {
  width: 20px;
  height: 20px;
}

.sell-features {
  display: flex;
  gap: 2rem;
}

.sell-feature {
  text-align: center;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  min-width: 120px;
}

.sell-feature-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sell-feature-icon svg {
  width: 32px;
  height: 32px;
  color: var(--gobid-black);
}

.sell-feature h3 {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  color: #171a20;
}

.sell-feature p {
  font-size: 0.85rem;
  color: #4a4a4a;
}

/* Section Icons */
.section-icon {
  width: 24px;
  height: 24px;
  display: inline-block;
  vertical-align: middle;
  margin-right: 0.5rem;
  color: var(--gobid-green);
}

/* Timed Badge Icon */
.timed-badge-icon {
  width: 16px;
  height: 16px;
  display: inline-block;
  vertical-align: middle;
  margin-right: 0.5rem;
  color: #000000;
}

.timed-badge {
  display: inline-flex;
  align-items: center;
  background-color: var(--gobid-yellow);
  color: #000000;
  padding: 0.4rem 1rem;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.75rem;
}

/* Newsletter Title Icon */
.newsletter-title-icon {
  width: 28px;
  height: 28px;
  display: inline-block;
  vertical-align: middle;
  margin-right: 0.5rem;
  color: #ffffff;
}

.newsletter-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

/* Branch Feature Icons */
.branch-feature-icon {
  font-size: 2rem;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.branch-feature-icon svg {
  width: 32px;
  height: 32px;
  color: var(--gobid-green);
}

@media (max-width: 768px) {
  .sell-content {
    flex-direction: column;
    text-align: center;
  }

  .sell-buttons {
    justify-content: center;
  }

  .sell-features {
    flex-direction: column;
    width: 100%;
  }

  .sell-feature {
    min-width: auto;
  }
}

/* ─── Branch Section (Bring Your Car to Branch) ─── */
.branch-section {
  background-color: #000000;
  padding: 4rem 1.5rem;
  color: white;
  border-top: 3px solid var(--gobid-green);
}

.branch-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 4rem;
}

.branch-text {
  flex: 1;
}

.branch-title {
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 1rem;
  color: #ffffff;
  line-height: 1.2;
}

.branch-description {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 2rem;
  line-height: 1.6;
}

.branch-features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.branch-feature-item {
  text-align: center;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.branch-feature-icon {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

.branch-feature-item h4 {
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: #ffffff;
}

.branch-feature-item p {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.4;
}

.btn-branch-primary {
  background-color: var(--gobid-green);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-block;
  text-decoration: none;
}

.btn-branch-primary:hover {
  background-color: #008c44;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 166, 81, 0.4);
}

.branch-image {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.branch-placeholder {
  width: 100%;
  max-width: 400px;
  height: 300px;
  background: linear-gradient(135deg, rgba(0, 166, 81, 0.1) 0%, rgba(0, 0, 0, 0.3) 100%);
  border: 2px dashed rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}

.branch-car-icon {
  width: 80px;
  height: 80px;
  color: var(--gobid-green);
}

.branch-placeholder p {
  font-size: 1.25rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
}

@media (max-width: 768px) {
  .branch-content {
    flex-direction: column;
    text-align: center;
  }

  .branch-features {
    grid-template-columns: 1fr;
  }

  .branch-placeholder {
    max-width: 100%;
    height: 200px;
  }
}

.search-section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1.25rem;
}

.search-bar-form {
  display: flex;
  gap: 1rem;
  width: 100%;
  max-width: 1100px;
  align-items: center;
}

.search-input-wrapper {
  flex-grow: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.search-input {
  width: 100%;
  padding: 0.75rem 3rem 0.75rem 1.25rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  color: #171a20;
  background-color: #ffffff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  outline: none;
}

.search-icon-btn {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: var(--gobid-green);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  transition: transform 0.2s;
}

.search-icon-btn:hover {
  transform: scale(1.1);
}

.btn-advanced-search {
  background-color: transparent;
  color: white;
  border: 1px solid white;
  border-radius: 4px;
  padding: 0.75rem 1.5rem;
  font-size: 0.9rem;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;
  cursor: pointer;
}

.btn-advanced-search:hover {
  background-color: white;
  color: var(--gobid-green);
}

.quick-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1.5rem;
}

.quick-categories-label {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
  margin-right: 0.25rem;
}

.quick-cat-btn {
  background-color: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  padding: 0.4rem 1rem;
  border-radius: 20px;
  font-size: 0.82rem;
  font-weight: 500;
  transition: all 0.2s ease;
  text-decoration: none;
}

.quick-cat-btn:hover {
  background-color: #ffffff;
  color: #1a56db;
  transform: translateY(-1px);
}

/* Vehicle Quick Filters */
.vehicle-quick-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.filter-label {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 600;
  margin-right: 0.5rem;
}

.quick-filter-select {
  padding: 0.5rem 0.85rem;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
  min-width: 140px;
}

.quick-filter-select:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.4);
}

.quick-filter-select:focus {
  border-color: #ffffff;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.15);
}

.quick-filter-select option {
  background: #1a1a2e;
  color: #ffffff;
}

.clear-filters-btn {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.4);
  padding: 0.4rem 0.85rem;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.clear-filters-btn:hover {
  background: rgba(239, 68, 68, 0.3);
  border-color: rgba(239, 68, 68, 0.6);
}

@media (max-width: 768px) {
  .vehicle-quick-filters {
    flex-direction: column;
    align-items: stretch;
  }
  
  .quick-filter-select {
    min-width: 100%;
  }
  
  .filter-label {
    margin-bottom: 0.25rem;
  }
}

/* ─── Partners Section (Infinite Marquee) ─── */
.partners-section {
  background-color: #ffffff;
  padding: 1.25rem 0;
  border-bottom: 1px solid #e5e7eb;
  overflow: hidden;
}

/* Fade mask on left and right edges */
.partners-marquee-wrapper {
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%);
  mask-image: linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%);
}

/* The scrolling track — two groups side by side */
.partners-marquee-track {
  display: flex;
  width: max-content;
  animation: marquee-scroll 22s linear infinite;
}

.partners-marquee-track:hover {
  animation-play-state: paused;
}

/* Each group holds one full set of logos */
.partners-marquee-group {
  display: flex;
  align-items: center;
  gap: 3.5rem;
  padding: 0 3.5rem;
  flex-shrink: 0;
}

@keyframes marquee-scroll {
  0%   { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.partner-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0.65;
  transition: opacity 0.3s;
  user-select: none;
  flex-shrink: 0;
}

.partner-logo:hover {
  opacity: 1;
}

.logo-text {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: #333;
}

.logo-desc {
  font-size: 0.65rem;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 600;
  margin-top: 2px;
  letter-spacing: 0.5px;
}

.partner-logo-img-dynamic {
  max-height: 38px;
  max-width: 140px;
  object-fit: contain;
  filter: grayscale(100%);
  opacity: 0.85;
  transition: all 0.3s ease;
}

.partner-logo:hover .partner-logo-img-dynamic {
  filter: grayscale(0%);
  opacity: 1;
}

.partner-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: inherit;
}

.partner-link:hover {
  text-decoration: none;
}

/* ─── Premium Titles ─── */
.section-title-premium {
  font-size: 1.5rem;
  font-weight: 700;
  color: #171a20;
  position: relative;
  letter-spacing: -0.3px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #f3f4f6;
  padding-bottom: 0.75rem;
}

.view-all-link {
  color: #006643;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
  transition: opacity 0.2s;
}

.view-all-link:hover {
  text-decoration: underline;
  opacity: 0.8;
}

/* ─── Live Events (Leilões ao Vivo) ─── */
.live-events-section {
  padding: 3rem 1.5rem;
  background-color: #f9fafb;
}

.live-events-scroll-container {
  position: relative;
  width: 100%;
}

.live-events-scroll {
  display: flex;
  gap: 1.5rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 0.5rem 0 1.5rem;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.live-events-scroll::-webkit-scrollbar {
  height: 6px;
}

.live-events-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.live-events-scroll::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 20px;
}

.event-card {
  flex: 0 0 340px;
  scroll-snap-align: start;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 14px rgba(0,0,0,0.06);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s, box-shadow 0.3s;
}

.event-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
}

.event-card-header {
  background-color: #ffd204;
  color: #171a20;
  padding: 0.6rem 1rem;
  font-weight: 600;
  font-size: 0.85rem;
  display: flex;
  justify-content: space-between;
}

.event-card-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-top: 0;
  margin-bottom: 0.65rem;
  cursor: pointer;
  transition: color 0.2s ease;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.event-card-title:hover {
  color: #006643;
}

.event-card-body {
  padding: 1rem;
  display: flex;
  gap: 1rem;
  flex-grow: 1;
}

.event-img-container {
  width: 110px;
  height: 110px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #f3f4f6;
}

.event-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.event-details {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  justify-content: center;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: #374151;
}

.detail-icon {
  width: 18px;
  height: 18px;
  stroke-width: 2;
  display: inline-block;
}

.badge-icon {
  width: 14px;
  height: 14px;
  stroke-width: 2;
}

.calendar-badge-icon {
  width: 16px;
  height: 16px;
  stroke-width: 2;
  margin-right: 0.5rem;
}

.quick-cat-icon {
  width: 16px;
  height: 16px;
  stroke-width: 2;
  margin-right: 0.5rem;
}

.heart-icon {
  width: 16px;
  height: 16px;
  stroke-width: 2;
}

.newsletter-icon {
  width: 14px;
  height: 14px;
  stroke-width: 2;
}

.detail-text {
  font-weight: 500;
}

.event-custom-badge {
  display: inline-block;
  align-self: flex-start;
  background-color: #005a36;
  color: white;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  margin-top: 4px;
}

.event-card-footer {
  padding: 0.875rem 1rem 1rem;
  border-top: 1px solid #f3f4f6;
  display: flex;
  gap: 0.75rem;
}

.btn-event-outline {
  flex: 1;
  background-color: transparent;
  color: #171a20;
  border: 1px solid #171a20;
  padding: 0.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  border-radius: 4px;
  text-align: center;
  text-transform: uppercase;
}

.btn-event-outline:hover {
  background-color: #f3f4f6;
}

.btn-event-solid {
  flex: 1.2;
  background-color: #171a20;
  color: white;
  padding: 0.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  border-radius: 4px;
  text-align: center;
  text-transform: uppercase;
  border: none;
}

.btn-event-solid:hover {
  background-color: #333333;
}

.event-prebid-note {
  font-size: 0.75rem;
  color: #4b5563;
  padding: 0 1rem 0.875rem;
  text-align: left;
  border-top: none;
}

/* ─── Featured Sales (Vendas em Destaque) ─── */
.featured-sales-section {
  padding: 3.5rem 1.5rem;
  background-color: #ffffff;
}

.sales-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
}

.sales-card {
  background-color: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.04);
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.sales-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.08);
}

.sales-card-img-wrapper {
  height: 180px;
  position: relative;
  background-color: #f3f4f6;
  overflow: hidden;
}

.sales-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s;
}

.sales-card:hover .sales-card-img {
  transform: scale(1.04);
}

/* Badges on image overlay */
.card-mpesa-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.25);
  padding: 0.25rem 0.55rem;
  border-radius: 99px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  z-index: 2;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.card-mpesa-icon {
  height: 14px;
  width: auto;
  object-fit: contain;
  border-radius: 2px;
  background: white;
  padding: 1px 3px;
}

.card-mpesa-tag span {
  color: white;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.3px;
}

.badge-overlay-container {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  display: flex;
  justify-content: flex-start;
  gap: 6px;
  flex-wrap: wrap;
}

.badge-item {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  display: inline-flex;
  align-items: center;
}

.date-badge {
  background-color: #ffd204;
  color: #171a20;
}

.bid-badge {
  background-color: rgba(23, 26, 32, 0.85);
  color: white;
  backdrop-filter: blur(4px);
}

.heart-badge {
  background-color: rgba(255, 255, 255, 0.9);
  color: #374151;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  backdrop-filter: blur(4px);
}

.heart-badge:hover {
  transform: scale(1.08);
}

.heart-badge.liked {
  background-color: #fee2e2;
  color: #ef4444;
}

.sales-card-info {
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex-grow: 1;
  text-align: left;
}

.sales-car-title {
  font-size: 1rem;
  font-weight: 600;
  color: #171a20;
  margin: 0;
  line-height: 1.4;
  height: 2.8rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sales-price-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-top: 1px solid #f3f4f6;
  padding-top: 0.6rem;
}

.sales-price-label {
  font-size: 0.7rem;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.sales-price-val {
  font-size: 1.15rem;
  font-weight: 700;
  color: #006643;
}

/* ─── Upcoming Auctions Section ─── */
.upcoming-auctions-section {
  padding: 5rem 1.5rem;
  background-color: #ffffff;
}

.upcoming-scroll-container {
  position: relative;
  width: 100%;
}

.upcoming-scroll {
  display: flex;
  gap: 1.5rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 0.5rem 0 1.5rem;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.upcoming-scroll::-webkit-scrollbar {
  height: 6px;
}

.upcoming-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.upcoming-scroll::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 20px;
}

.upcoming-card {
  flex: 0 0 280px;
  scroll-snap-align: start;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);
  border: 1px solid #e5e7eb;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s, box-shadow 0.3s;
}

.upcoming-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0,0,0,0.1);
}

.upcoming-img-wrapper {
  height: 160px;
  position: relative;
  overflow: hidden;
  background-color: #f3f4f6;
}

.upcoming-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.upcoming-card:hover .upcoming-img {
  transform: scale(1.05);
}

.upcoming-badge-time {
  position: absolute;
  bottom: 10px;
  left: 10px;
  right: 10px;
  background-color: rgba(23, 26, 32, 0.85);
  backdrop-filter: blur(4px);
  color: white;
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 600;
  text-align: center;
}

.upcoming-info {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.upcoming-category {
  font-size: 0.7rem;
  text-transform: uppercase;
  color: #f57c00;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-bottom: 0.35rem;
}

.upcoming-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 0.75rem 0;
  line-height: 1.4;
  height: 2.8em;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.upcoming-price-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-top: 1px solid #f3f4f6;
  padding-top: 0.6rem;
  margin-top: auto;
}

.upcoming-price-label {
  font-size: 0.7rem;
  color: #6b7280;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.upcoming-price-val {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
}

.upcoming-footer {
  padding: 0 1.25rem 1.25rem;
}

.btn-upcoming-detail {
  width: 100%;
  background-color: transparent;
  border: 1px solid #e5e7eb;
  color: var(--text-primary);
  padding: 0.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.upcoming-card:hover .btn-upcoming-detail {
  background-color: var(--text-primary);
  color: white;
  border-color: var(--text-primary);
}

/* ─── Interests Section (What others are interested in) ─── */
.interests-section {
  padding: 3rem 1.5rem;
  background-color: #f9fafb;
}

.interests-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.interest-card {
  background: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.03);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s;
}

.interest-card:hover {
  transform: translateY(-3px);
}

.interest-img-wrapper {
  height: 160px;
  position: relative;
  background-color: #f3f4f6;
}

.interest-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.coming-soon-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background-color: #005a36;
  color: white;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.interest-heart-btn {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background-color: rgba(255, 255, 255, 0.9);
  color: #374151;
  border: none;
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  backdrop-filter: blur(4px);
}

.interest-heart-btn:hover {
  transform: scale(1.05);
}

.interest-heart-btn.liked {
  background-color: #fee2e2;
  color: #ef4444;
}

.interest-info {
  padding: 0.85rem 1rem;
  text-align: left;
}

.interest-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #171a20;
  margin: 0 0 2px;
}

.interest-sub {
  font-size: 0.75rem;
  color: #6b7280;
}

/* ─── Placeholders & Empty states ─── */
.loading-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  color: #6b7280;
  gap: 0.5rem;
}

.loading-spinner {
  width: 30px;
  height: 30px;
  border: 3px solid #f3f4f6;
  border-top-color: #006643;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state-card {
  padding: 3rem 0;
  color: #6b7280;
  font-style: italic;
}

/* ─── Mobile Adjustments ─── */
@media (max-width: 768px) {
  .search-bar-form {
    flex-direction: column;
    gap: 0.75rem;
    align-items: stretch;
  }
  
  .btn-advanced-search {
    width: 100%;
    text-align: center;
  }

  .event-card {
    flex: 0 0 290px;
  }

  .live-events-scroll {
    gap: 1rem;
  }
}

@media (max-width: 480px) {
  .hero-actions {
    flex-direction: column;
    align-items: center;
  }

  .hero-btn {
    width: 100%;
    max-width: 100%;
  }
}

/* ─── Newsletter Section (GoBid Green Style) ─── */
.newsletter-section {
  padding: clamp(50px, 6vw, 75px) 1.5rem;
  background: var(--gobid-green);
  color: #ffffff;
  text-align: center;
  position: relative;
  overflow: hidden;
  border-top: 3px solid var(--gobid-yellow);
}

.newsletter-section::before {
  display: none;
}

.newsletter-container {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  position: relative;
  z-index: 2;
}

.newsletter-icon {
  font-size: 3.5rem;
  margin-bottom: 1rem;
}

.newsletter-title {
  font-size: clamp(1.75rem, 5vw, 2.5rem);
  font-weight: 800;
  margin-bottom: 0.75rem;
  letter-spacing: -0.5px;
  line-height: 1.2;
  color: #ffffff;
}

.newsletter-subtitle {
  font-size: clamp(0.95rem, 2vw, 1.15rem);
  color: rgba(255, 255, 255, 0.9);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
  font-weight: 500;
}

.newsletter-form {
  width: 100%;
  max-width: 620px;
}

.newsletter-input-group {
  display: flex;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50px;
  padding: 6px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.newsletter-input-group:focus-within {
  border-color: rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.2), 0 4px 14px rgba(0, 0, 0, 0.15);
}

.newsletter-input {
  flex-grow: 1;
  background: transparent;
  border: none;
  outline: none;
  padding: 0.75rem 1.5rem;
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 500;
}

.newsletter-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.btn-newsletter-submit {
  background-color: var(--gobid-black);
  color: #ffffff;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.btn-newsletter-submit:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
  background-color: #333;
}

.btn-newsletter-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.newsletter-disclaimer {
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.newsletter-disclaimer svg {
  color: rgba(255, 255, 255, 0.6);
}

@media (max-width: 600px) {
  .newsletter-input-group {
    flex-direction: column;
    background: rgba(255, 255, 255, 0.2);
    border: 2px solid rgba(255, 255, 255, 0.3);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
    padding: 1rem;
    gap: 0.75rem;
    border-radius: 20px;
  }

  .newsletter-input {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.5);
    border-radius: 50px;
    padding: 0.85rem 1.5rem;
    width: 100%;
    color: #0f172a;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }

  .newsletter-input-group:focus-within .newsletter-input {
    border-color: rgba(255, 255, 255, 0.8);
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.2);
  }
  
  .btn-newsletter-submit {
    border-radius: 50px;
    padding: 0.85rem 2rem;
    width: 100%;
  }
  .stats-row .stat-card:last-child {
    grid-column: auto;
  }
}

/* ── Antigravity Welcome Experience (Fluid Waves, No Box) ── */
.antigravity-welcome-screen {
  position: fixed;
  inset: 0;
  z-index: 20000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.96) 0%, rgba(248, 250, 252, 0.98) 100%);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.dark .antigravity-welcome-screen {
  background: radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0.96) 0%, rgba(3, 7, 18, 0.98) 100%);
}

.antigravity-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.antigravity-content {
  position: relative;
  z-index: 2;
  max-width: 820px;
  width: 90%;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 1.5rem;
  pointer-events: auto;
}

.antigravity-pill-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(226, 232, 240, 0.8);
  padding: 0.45rem 1.15rem;
  border-radius: 9999px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(10px);
  animation: floatBadge 4s ease-in-out infinite;
}

.dark .antigravity-pill-badge {
  background: rgba(30, 41, 59, 0.7);
  border-color: rgba(51, 65, 85, 0.8);
  color: #f1f5f9;
  box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.3);
}

.antigravity-logo {
  height: 22px;
  width: auto;
  object-fit: contain;
}

.antigravity-title {
  font-size: clamp(2.2rem, 5.5vw, 4.2rem);
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.035em;
  color: #0f172a;
  margin-bottom: 1.4rem;
}

.dark .antigravity-title {
  color: #f8fafc;
}

.antigravity-title .gradient-text {
  background: linear-gradient(135deg, #1d4ed8 0%, #06b6d4 50%, #4338ca 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.antigravity-subtitle {
  font-size: clamp(1rem, 2vw, 1.25rem);
  color: #64748b;
  line-height: 1.6;
  max-width: 580px;
  margin: 0 auto 2.5rem;
  font-weight: 400;
}

.dark .antigravity-subtitle {
  color: #94a3b8;
}

.antigravity-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.antigravity-btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  background: #0f172a;
  color: #ffffff;
  padding: 0.95rem 2rem;
  border-radius: 9999px;
  font-size: 1.02rem;
  font-weight: 600;
  border: 1px solid #1e293b;
  cursor: pointer;
  box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.3);
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.dark .antigravity-btn-primary {
  background: #ffffff;
  color: #0f172a;
  border-color: #e2e8f0;
  box-shadow: 0 10px 25px -5px rgba(255, 255, 255, 0.2);
}

.antigravity-btn-primary:hover {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 16px 32px -6px rgba(15, 23, 42, 0.4);
}

.antigravity-btn-secondary {
  display: inline-flex;
  align-items: center;
  padding: 0.95rem 2rem;
  border-radius: 9999px;
  font-size: 1.02rem;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.8);
  color: #334155;
  border: 1px solid rgba(203, 213, 225, 0.8);
  backdrop-filter: blur(10px);
  cursor: pointer;
  text-decoration: none;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.dark .antigravity-btn-secondary {
  background: rgba(30, 41, 59, 0.7);
  color: #e2e8f0;
  border-color: rgba(71, 85, 105, 0.7);
}

.antigravity-btn-secondary:hover {
  background: rgba(241, 245, 249, 1);
  transform: translateY(-2px);
  color: #0f172a;
}

.antigravity-close-btn {
  position: absolute;
  top: 2rem;
  right: 2.2rem;
  z-index: 10;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(226, 232, 240, 0.8);
  color: #64748b;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
  transition: all 0.2s ease;
}

.dark .antigravity-close-btn {
  background: rgba(30, 41, 59, 0.7);
  border-color: rgba(51, 65, 85, 0.8);
  color: #94a3b8;
}

.antigravity-close-btn:hover {
  transform: scale(1.08) rotate(90deg);
  background: #ffffff;
  color: #0f172a;
}

.dark .antigravity-close-btn:hover {
  background: #334155;
  color: #f8fafc;
}

@keyframes floatBadge {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-4px);
  }
}

.fade-welcome-enter-active,
.fade-welcome-leave-active {
  transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-welcome-enter-from,
.fade-welcome-leave-to {
  opacity: 0;
  transform: scale(1.02);
}

/* Animations */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ── Premium Empty State Styles ── */
.premium-empty-state {
  position: relative;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(229, 231, 235, 0.7);
  border-radius: 20px;
  padding: 3.5rem 2rem;
  text-align: center;
  overflow: hidden;
  margin-bottom: 2.5rem;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.02);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  width: 100%;
}

.premium-empty-state:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
}

.empty-state-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 250px;
  height: 250px;
  background: radial-gradient(circle, rgba(26, 86, 219, 0.05) 0%, rgba(255, 255, 255, 0) 70%);
  z-index: 1;
  pointer-events: none;
}

.empty-state-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon-pulse {
  position: relative;
  width: 72px;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.icon-pulse-shadow {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background-color: rgba(239, 68, 68, 0.15);
  animation: pulse-ring 2.5s cubic-bezier(0.215, 0.610, 0.355, 1) infinite;
}

.icon-pulse-core {
  width: 40px;
  height: 40px;
  stroke-width: 2;
  z-index: 2;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.08));
  display: flex;
  align-items: center;
  justify-content: center;
}

@keyframes pulse-ring {
  0% {
    transform: scale(0.75);
    opacity: 0.8;
  }
  80%, 100% {
    transform: scale(1.35);
    opacity: 0;
  }
}

.empty-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
}

.empty-text {
  font-size: 0.9rem;
  color: var(--text-secondary);
  max-width: 460px;
  line-height: 1.6;
  margin-bottom: 1.75rem;
}

.empty-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-empty-action {
  background-color: var(--btn-primary-bg);
  color: white;
  padding: 0.65rem 1.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 30px;
  text-decoration: none;
  transition: all 0.25s ease;
  box-shadow: 0 4px 12px rgba(26, 86, 219, 0.15);
}

.btn-empty-action:hover {
  background-color: #1a56db;
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(26, 86, 219, 0.25);
  color: white;
}

.btn-empty-action-outline {
  background-color: white;
  color: var(--text-primary);
  border: 1px solid #e5e7eb;
  padding: 0.65rem 1.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 30px;
  text-decoration: none;
  transition: all 0.25s ease;
}

.btn-empty-action-outline:hover {
  background-color: #f9fafb;
  border-color: #d1d5db;
  transform: translateY(-1px);
}

/* ─── Stats/Trust Section ─── */
.stats-section {
  background: linear-gradient(135deg, #1a56db 0%, #3e6ae1 100%);
  padding: 4rem 1.5rem;
  color: white;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.stat-item {
  text-align: center;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.3s ease, background 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.15);
}

.stat-icon {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
}

.stat-number {
  font-size: 2.25rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  line-height: 1.2;
}

.stat-label {
  font-size: 0.95rem;
  font-weight: 500;
  opacity: 0.9;
}

/* ─── How It Works Section ─── */
.how-it-works-section {
  padding: 5rem 1.5rem;
  background: #f9fafb;
}

.section-header-center {
  text-align: center;
  margin-bottom: 2.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.section-header-center .section-title-premium {
  font-size: 1.8rem;
  margin-bottom: 0.5rem;
}

.section-subtitle {
  font-size: 1.05rem;
  color: #6b7280;
  text-align: center;
  margin-top: 0.25rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.5;
}

.steps-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  gap: 2rem;
  max-width: 1200px;
  margin: 3rem auto;
  position: relative;
}

.step-item {
  flex: 1;
  text-align: center;
  position: relative;
  z-index: 2;
}

.step-number {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3e6ae1, #1a56db);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 auto 1rem;
  box-shadow: 0 4px 12px rgba(62, 106, 225, 0.3);
}

.step-icon {
  font-size: 2rem;
  margin-bottom: 1rem;
}

.step-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.step-description {
  font-size: 0.9rem;
  color: #6b7280;
  line-height: 1.5;
}

.step-connector {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, #3e6ae1, #e5e7eb);
  margin-top: 2rem;
  position: relative;
}

.step-connector::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  background: #3e6ae1;
  border-radius: 50%;
}

.how-it-works-cta {
  text-align: center;
  margin-top: 3rem;
}

.btn-lg {
  padding: 1rem 2.5rem;
  font-size: 1rem;
}

/* ── Mobile Responsiveness Enhancements ── */
@media (max-width: 768px) {
  .hero-section {
    padding: 85px 1.25rem 2.5rem;
    min-height: auto;
  }

  .hero-eyebrow {
    font-size: 0.8rem;
    padding: 0.35rem 0.75rem;
    margin-bottom: 0.75rem;
    max-width: 100%;
    white-space: normal;
    text-align: center;
  }

  .hero-title {
    font-size: 1.8rem;
    line-height: 1.25;
    margin-bottom: 0.75rem;
  }

  .hero-subtitle {
    font-size: 0.95rem;
    margin-bottom: 1.5rem;
    line-height: 1.5;
  }

  .hero-actions {
    flex-direction: column;
    width: 100%;
    gap: 0.75rem;
    padding: 0 0.5rem;
  }

  .hero-btn {
    width: 100%;
    justify-content: center;
    padding: 0.875rem 1.5rem;
    font-size: 0.95rem;
  }

  .search-section {
    padding: 2rem 1.25rem;
  }

  .search-section-title {
    font-size: 1.35rem;
    margin-bottom: 1rem;
    text-align: center;
  }

  .search-bar-form {
    flex-direction: column;
    gap: 0.75rem;
  }

  .search-input-wrapper {
    width: 100%;
  }

  .btn-advanced-search {
    width: 100%;
    text-align: center;
    justify-content: center;
    padding: 0.8rem 1rem;
  }

  .quick-categories {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 0.5rem;
    margin-top: 1rem;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }

  .quick-categories::-webkit-scrollbar {
    display: none;
  }

  .quick-cat-btn {
    flex-shrink: 0;
    white-space: nowrap;
  }

  .section-header {
    margin-bottom: 1.25rem;
    padding-bottom: 0.5rem;
  }

  .section-title-premium {
    font-size: 1.35rem;
  }

  .section-header-center {
    margin-bottom: 1.75rem;
  }

  .section-header-center .section-title-premium {
    font-size: 1.5rem;
  }

  .section-subtitle {
    font-size: 0.95rem;
    padding: 0 0.5rem;
  }

  .how-it-works-section {
    padding: 2.5rem 1.25rem;
  }

  .steps-container {
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    margin: 1.75rem auto 1.5rem;
  }

  .step-item {
    width: 100%;
    max-width: 340px;
    background: #ffffff;
    padding: 1.5rem 1.25rem;
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.04);
    border: 1px solid #f0f0f0;
  }

  .step-number {
    width: 42px;
    height: 42px;
    font-size: 1.1rem;
    margin-bottom: 0.75rem;
  }

  .step-icon {
    font-size: 1.75rem;
    margin-bottom: 0.5rem;
  }

  .step-title {
    font-size: 1.05rem;
  }

  .step-description {
    font-size: 0.85rem;
  }

  .step-connector {
    width: 2px;
    height: 24px;
    background: linear-gradient(180deg, #3e6ae1, #cbd5e1);
    margin: -0.25rem auto;
    position: relative;
  }

  .step-connector::after {
    display: none;
  }

  .how-it-works-cta {
    margin-top: 2rem;
  }

  .how-it-works-cta .btn-lg {
    width: 100%;
    max-width: 340px;
    padding: 0.875rem 1.5rem;
  }

  .stats-section {
    padding: 2rem 1.25rem;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.85rem;
  }

  .stat-item {
    padding: 1rem 0.75rem;
  }

  .stat-icon {
    font-size: 1.5rem;
    margin-bottom: 0.35rem;
  }

  .stat-number {
    font-size: 1.35rem;
  }

  .stat-label {
    font-size: 0.75rem;
  }
}

/* ── Finished Auctions Styles ── */
.finished-auctions-section {
  padding: 3.5rem 1.5rem;
  background-color: #f9fafb;
}

.finished-card {
  border-color: #e5e7eb;
}

.finished-img-wrapper {
  background-color: #111;
}

.sales-card-img.dimmed {
  opacity: 0.65;
  filter: grayscale(40%);
}

.finished-overlay-badge {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(17, 24, 39, 0.85);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.15);
  pointer-events: none;
}

.finished-price {
  color: #4b5563 !important;
}

/* ─── Horizontal Interactive Day Calendar Bar (Matches user screenshot) ─── */
.horizontal-calendar-section {
  padding: 1.75rem 0 2rem;
  background-color: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.dark .horizontal-calendar-section {
  background-color: #0f172a;
  border-bottom-color: #1e293b;
}

.calendar-bar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}

.calendar-bar-badge {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 1px;
  color: #1a56db;
  text-transform: uppercase;
  display: block;
  margin-bottom: 0.25rem;
}

.calendar-bar-title {
  font-size: 1.35rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}

.dark .calendar-bar-title {
  color: #ffffff;
}

.calendar-bar-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.month-label {
  font-size: 0.88rem;
  font-weight: 700;
  color: #475569;
  background: white;
  padding: 0.4rem 0.85rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.dark .month-label {
  background: #1e293b;
  border-color: #334155;
  color: #cbd5e1;
}

.btn-reset-day-filter {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.4rem 0.85rem;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-reset-day-filter:hover {
  background: #dc2626;
  transform: translateY(-1px);
}

.calendar-strip-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.calendar-strip {
  display: flex;
  gap: 0.6rem;
  overflow-x: auto;
  scroll-behavior: smooth;
  padding: 0.5rem 0.25rem 0.75rem;
  scrollbar-width: thin;
  scrollbar-color: #1a56db #e2e8f0;
}

.calendar-strip::-webkit-scrollbar {
  height: 6px;
}

.calendar-strip::-webkit-scrollbar-track {
  background: #e2e8f0;
  border-radius: 4px;
}

.calendar-strip::-webkit-scrollbar-thumb {
  background: #1a56db;
  border-radius: 4px;
}

.cal-nav-arrow {
  background: white;
  border: 1px solid #cbd5e1;
  color: #1a56db;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.06);
  transition: all 0.2s ease;
  z-index: 2;
}

.cal-nav-arrow:hover {
  background: #1a56db;
  color: white;
  border-color: #1a56db;
  transform: scale(1.08);
}

.dark .cal-nav-arrow {
  background: #1e293b;
  border-color: #334155;
  color: #60a5fa;
}

/* Day card matching user screenshot exactly */
.cal-day-card {
  min-width: 52px;
  height: 82px;
  background: #f1f5f9;
  border: 1.5px solid transparent;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.25rem 0.4rem;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  flex-shrink: 0;
}

.dark .cal-day-card {
  background: #1e293b;
}

.cal-day-card:hover {
  background: #e2e8f0;
  transform: translateY(-2px);
}

.dark .cal-day-card:hover {
  background: #334155;
}

.cal-day-card.is-today {
  border-color: #93c5fd;
}

.cal-day-card.is-active {
  background: white;
  border-color: #1a56db;
  box-shadow: 0 4px 14px rgba(26, 86, 219, 0.2);
}

.dark .cal-day-card.is-active {
  background: #0f172a;
  border-color: #3b82f6;
}

.cal-day-num {
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
}

.dark .cal-day-num {
  color: #ffffff;
}

.cal-day-card.is-active .cal-day-num {
  color: #1a56db;
}

.cal-day-name {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: lowercase;
}

.cal-day-badge {
  background: #0284c7;
  color: white;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 1px 7px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.12);
}

.cal-day-card.is-active .cal-day-badge {
  background: #1a56db;
}
</style>
