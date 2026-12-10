<template>
  <Transition name="mpesa-fade">
    <div v-if="isOpen" class="mpesa-modal-overlay" @click.self="closeModal">
      <div class="mpesa-modal-card animate-scale-in">
        <!-- Close Button -->
        <button class="mpesa-close-btn" @click="closeModal" aria-label="Fechar"><X :size="20" /></button>

        <!-- Brand Header (Dynamic Brand Theme for M-Pesa, eMola, Visa & Wallet) -->
        <div 
          class="mpesa-brand-header" 
          :class="{
            'header-mpesa': selectedMethod === 'mpesa',
            'header-emola': selectedMethod === 'emola',
            'header-visa': selectedMethod === 'visa',
            'header-wallet': selectedMethod === 'wallet'
          }"
        >
          <div class="mpesa-logo-wrap">
            <img v-if="selectedMethod === 'mpesa'" src="/mpesa-logo.png" alt="Vodacom M-Pesa" class="checkout-brand-logo-img" />
            <img v-else-if="selectedMethod === 'emola'" src="/emola-logo.png" alt="Movitel eMola" class="checkout-brand-logo-img" />
            <img v-else-if="selectedMethod === 'visa'" src="/visa-logo.png" alt="Visa" class="checkout-brand-logo-img" />
            <div v-else-if="selectedMethod === 'wallet'" class="wallet-header-icon-box"><Wallet :size="26" /></div>
            <span class="mpesa-sub-tag">{{ selectedMethod === 'mpesa' ? 'Vodacom C2B' : selectedMethod === 'emola' ? 'Movitel eMola' : selectedMethod === 'visa' ? 'Visa Secure' : 'Carteira Digital' }}</span>
          </div>
          <p class="mpesa-merchant">Pagamento seguro para <strong>Prime Auction</strong></p>
        </div>

        <!-- STEP 1: Phone / Payment Entry -->
        <div v-if="step === 'phone'" class="mpesa-step-content">

          <!-- Card de Transparência Financeira: Taxa Reembolsável (Colapsável) -->
          <div class="transparency-guarantee-card" :class="{ 'is-expanded': showGuaranteeDetails }">
            <div 
              class="tg-header" 
              @click="showGuaranteeDetails = !showGuaranteeDetails"
              role="button"
              tabindex="0"
              @keydown.enter.prevent="showGuaranteeDetails = !showGuaranteeDetails"
              @keydown.space.prevent="showGuaranteeDetails = !showGuaranteeDetails"
              title="Clique para ver ou ocultar as regras de reembolso"
            >
              <div class="tg-header-left">
                <span class="tg-badge"><ShieldCheck :size="14" style="vertical-align:-2px" /> Garantia Reembolsável</span>
                <span class="tg-amount-preview">{{ formatCurrency(customAmount) }}</span>
              </div>
              <div class="tg-toggle-action">
                <span class="tg-toggle-text">{{ showGuaranteeDetails ? 'Ocultar regras' : 'Como funciona?' }}</span>
                <span class="tg-chevron" :class="{ 'rotated': showGuaranteeDetails }"><ChevronDown :size="14" /></span>
              </div>
            </div>

            <Transition name="expand-fade">
              <div v-if="showGuaranteeDetails" class="tg-collapsible-content">
                <p class="tg-body">
                  Ao participar neste leilão, deverá pagar uma taxa de inscrição de <strong>{{ formatCurrency(customAmount) }}</strong>. 
                  Este montante funciona como uma <strong>garantia de participação reembolsável</strong> e <strong>será disponibilizado para reembolso</strong> após o encerramento do leilão, conforme as condições aplicáveis.
                </p>
                <div class="tg-options-grid">
                  <div class="tg-opt-item">
                    <span class="tg-opt-icon"><Wallet :size="20" /></span>
                    <div>
                      <strong>Opção A — Manter o Saldo:</strong>
                      <p>Mantenha o saldo na sua carteira digital para participar em futuros leilões sem novo pagamento.</p>
                    </div>
                  </div>
                  <div class="tg-opt-item">
                    <span class="tg-opt-icon"><Landmark :size="20" /></span>
                    <div>
                      <strong>Opção B — Solicitar Levantamento:</strong>
                      <p>Transfira o saldo disponível para a sua conta bancária ou M-Pesa quando o leilão terminar.</p>
                    </div>
                  </div>
                </div>
                <div class="tg-footer-note">
                  <Info :size="14" style="vertical-align:-2px; flex-shrink:0" /> Não se trata de uma taxa administrativa não reembolsável, mas de um valor seguro que poderá recuperar de acordo com as regras de participação.
                </div>
              </div>
            </Transition>
          </div>
          
          <!-- Payment Method Selector Tabs: M-Pesa | eMola | Visa | Carteira Digital -->
          <div class="method-selector-section">
            <label class="method-section-title">Método de Pagamento</label>
            <div class="method-tabs-grid">
              <!-- Carteira Tab -->
              <button 
                type="button" 
                class="method-tab-btn" 
                :class="{ active: selectedMethod === 'wallet' }"
                @click="selectedMethod = 'wallet'"
              >
                <div class="method-badge wallet-bg">
                  <Wallet :size="18" />
                </div>
                <span class="method-tab-label">Carteira ({{ formatCurrencyCompact(userWallet?.availableBalance || 0) }})</span>
              </button>

              <!-- M-Pesa Tab -->
              <button 
                type="button" 
                class="method-tab-btn" 
                :class="{ active: selectedMethod === 'mpesa' }"
                @click="selectedMethod = 'mpesa'"
              >
                <div class="method-badge mpesa-bg">
                  <img src="/mpesa-logo.png" alt="M-Pesa" class="method-logo-img" />
                </div>
                <span class="method-tab-label">M-Pesa</span>
              </button>

              <!-- eMola Tab -->
              <button 
                type="button" 
                class="method-tab-btn" 
                :class="{ active: selectedMethod === 'emola' }"
                @click="selectedMethod = 'emola'"
              >
                <div class="method-badge emola-bg">
                  <img src="/emola-logo.png" alt="eMola" class="method-logo-img" />
                </div>
                <span class="method-tab-label">eMola</span>
              </button>

              <!-- Visa / Credit Card Tab -->
              <button 
                type="button" 
                class="method-tab-btn" 
                :class="{ active: selectedMethod === 'visa' }"
                @click="selectedMethod = 'visa'"
              >
                <div class="method-badge visa-bg">
                  <img src="/visa-logo.png" alt="Visa" class="method-logo-img" />
                </div>
                <span class="method-tab-label">Cartão</span>
              </button>
            </div>
          </div>

          <!-- M-PESA FORM -->
          <form v-if="selectedMethod === 'mpesa'" @submit.prevent="handleInitiatePayment" class="mpesa-form">
            <label class="input-label-clean">Número de telefone (9 dígitos)</label>
            <div class="phone-input-group">
              <span class="country-code">+258</span>
              <input
                type="tel"
                v-model="phoneNumber"
                placeholder="84XXXXXXX / 85XXXXXXX"
                class="phone-input"
                maxlength="9"
                required
                :disabled="loading"
              />
            </div>
            <p v-if="phoneError" class="input-error-msg">{{ phoneError }}</p>

            <div v-if="paymentConfig.customerNameQueryEnabled" style="margin-bottom: 0.75rem; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
              <button
                type="button"
                @click="lookupCustomerName"
                :disabled="checkingCustomerName || !/^(84|85)\d{7}$/.test(phoneNumber.replace(/\D/g, ''))"
                style="font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.65rem; border-radius: 8px; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155; cursor: pointer;"
              >
                <User v-if="!checkingCustomerName" :size="13" style="vertical-align:-2px" /> {{ checkingCustomerName ? 'A verificar...' : 'Verificar Titular M-Pesa' }}
              </button>
              <span v-if="maskedCustomerName" style="font-size: 0.78rem; font-weight: 700; color: #059669;">
                <CheckCircle2 :size="14" style="vertical-align:-2px" /> {{ maskedCustomerName }}
              </span>
            </div>

            <!-- Order Summary -->
            <div class="checkout-summary-box">
              <h5 class="summary-box-title">Detalhes da Participação</h5>
              <div class="summary-line">
                <span>Leilão:</span>
                <span class="summary-auction-title">{{ auctionTitle }}</span>
              </div>
              <div class="summary-line">
                <span>Taxa de Inscrição:</span>
                <span style="font-weight: 700; color: #10b981;">{{ formatCurrency(customAmount) }}</span>
              </div>
              <div v-if="proposedBidAmount" class="summary-line" style="background: rgba(59, 130, 246, 0.08); padding: 6px 10px; border-radius: 8px; margin: 6px 0;">
                <span style="color: #1e40af; font-weight: 600;">Lance a Ativar:</span>
                <span style="font-weight: 700; color: #1e40af;">{{ formatCurrency(proposedBidAmount) }}</span>
              </div>
              <div class="summary-line total-line">
                <strong>Total a Pagar Agora</strong>
                <strong class="total-amount">{{ formatCurrency(customAmount) }}</strong>
              </div>
            </div>

            <p class="banking-security-note">
              <Lock :size="14" style="vertical-align:-2px" /> Pagamento único de taxa para habilitar a sua participação neste leilão.
            </p>

            <button type="submit" class="btn btn-vibrant-pay" :disabled="loading || !phoneNumber || !customAmount || customAmount <= 0">
              <span v-if="loading" class="spinner-inline"></span>
              <span>{{ loading ? 'A enviar pedido STK Push...' : (proposedBidAmount ? 'Pagar Taxa & Ativar Lance' : 'Pagar Taxa de Participação') }}</span>
            </button>
          </form>

          <!-- EMOLA FORM -->
          <form v-else-if="selectedMethod === 'emola'" @submit.prevent="handleInitiatePayment" class="mpesa-form">
            <label class="input-label-clean">Número de telefone eMola (9 dígitos)</label>
            <div class="phone-input-group">
              <span class="country-code">+258</span>
              <input
                type="tel"
                v-model="phoneNumber"
                placeholder="86XXXXXXX / 87XXXXXXX"
                class="phone-input"
                maxlength="9"
                required
                :disabled="loading"
              />
            </div>
            <p v-if="phoneError" class="input-error-msg">{{ phoneError }}</p>

            <div v-if="paymentConfig.customerNameQueryEnabled" style="margin-bottom: 0.75rem; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
              <button
                type="button"
                @click="lookupCustomerName"
                :disabled="checkingCustomerName || !/^(84|85)\d{7}$/.test(phoneNumber.replace(/\D/g, ''))"
                style="font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.65rem; border-radius: 8px; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155; cursor: pointer;"
              >
                <User v-if="!checkingCustomerName" :size="13" style="vertical-align:-2px" /> {{ checkingCustomerName ? 'A verificar...' : 'Verificar Titular M-Pesa' }}
              </button>
              <span v-if="maskedCustomerName" style="font-size: 0.78rem; font-weight: 700; color: #059669;">
                <CheckCircle2 :size="14" style="vertical-align:-2px" /> {{ maskedCustomerName }}
              </span>
            </div>

            <!-- Order Summary -->
            <div class="checkout-summary-box">
              <h5 class="summary-box-title">Detalhes da Participação</h5>
              <div class="summary-line">
                <span>Leilão:</span>
                <span class="summary-auction-title">{{ auctionTitle }}</span>
              </div>
              <div class="summary-line">
                <span>Taxa de Inscrição:</span>
                <span style="font-weight: 700; color: #10b981;">{{ formatCurrency(customAmount) }}</span>
              </div>
              <div v-if="proposedBidAmount" class="summary-line" style="background: rgba(59, 130, 246, 0.08); padding: 6px 10px; border-radius: 8px; margin: 6px 0;">
                <span style="color: #1e40af; font-weight: 600;">Lance a Ativar:</span>
                <span style="font-weight: 700; color: #1e40af;">{{ formatCurrency(proposedBidAmount) }}</span>
              </div>
              <div class="summary-line total-line">
                <strong>Total a Pagar Agora</strong>
                <strong class="total-amount">{{ formatCurrency(customAmount) }}</strong>
              </div>
            </div>

            <p class="banking-security-note" style="color: #b45309; font-weight: 600;">
              <Clock :size="14" style="vertical-align:-2px" /> Integração directa Movitel eMola em activação. Por favor utilize M-Pesa ou Carteira Digital.
            </p>

            <button type="button" class="btn btn-vibrant-pay emola-btn-style" disabled style="opacity: 0.55; cursor: not-allowed;">
              <span>eMola Brevemente Disponível</span>
            </button>
          </form>

          <!-- VISA FORM -->
          <form v-else-if="selectedMethod === 'visa'" @submit.prevent="handleInitiatePayment" class="mpesa-form">
            <label class="input-label-clean">Número do Cartão de Crédito</label>
            <input
              type="text"
              placeholder="4532 •••• •••• ••••"
              class="phone-input"
              style="width: 100%; border-radius: 12px; margin-bottom: 0.75rem;"
            />
            <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
              <input type="text" placeholder="MM/AA" class="phone-input" style="flex: 1; border-radius: 12px;" />
              <input type="text" placeholder="CVV" class="phone-input" style="flex: 1; border-radius: 12px;" />
            </div>

            <!-- Order Summary -->
            <div class="checkout-summary-box">
              <h5 class="summary-box-title">Detalhes da Participação</h5>
              <div class="summary-line">
                <span>Leilão:</span>
                <span class="summary-auction-title">{{ auctionTitle }}</span>
              </div>
              <div class="summary-line">
                <span>Taxa de Inscrição:</span>
                <span style="font-weight: 700; color: #10b981;">{{ formatCurrency(customAmount) }}</span>
              </div>
              <div v-if="proposedBidAmount" class="summary-line" style="background: rgba(59, 130, 246, 0.08); padding: 6px 10px; border-radius: 8px; margin: 6px 0;">
                <span style="color: #1e40af; font-weight: 600;">Lance a Ativar:</span>
                <span style="font-weight: 700; color: #1e40af;">{{ formatCurrency(proposedBidAmount) }}</span>
              </div>
              <div class="summary-line total-line">
                <strong>Total a Pagar Agora</strong>
                <strong class="total-amount">{{ formatCurrency(customAmount) }}</strong>
              </div>
            </div>

            <p class="banking-security-note" style="color: #b45309; font-weight: 600;">
              <Clock :size="14" style="vertical-align:-2px" /> Pagamento por Cartão Visa/Mastercard em activação. Por favor utilize M-Pesa ou Carteira Digital.
            </p>

            <button type="button" class="btn btn-vibrant-pay visa-btn-style" disabled style="opacity: 0.55; cursor: not-allowed;">
              <span>Cartão Brevemente Disponível</span>
            </button>
          </form>

          <!-- WALLET FORM (Reserva com Saldo da Carteira) -->
          <div v-else-if="selectedMethod === 'wallet'" class="wallet-form-pane">
            <div class="wallet-balance-box">
              <div class="wb-icon-col"><Wallet :size="26" /></div>
              <div class="wb-text-col">
                <span class="wb-label">Saldo Disponível na Carteira</span>
                <div class="wb-amount">{{ formatCurrency(userWallet?.availableBalance || 0) }}</div>
              </div>
              <span 
                class="wb-status-pill"
                :class="(userWallet?.availableBalance || 0) >= customAmount ? 'pill-ok' : 'pill-low'"
              >
                <CheckCircle2 v-if="(userWallet?.availableBalance || 0) >= customAmount" :size="13" style="vertical-align:-2px" /> {{ (userWallet?.availableBalance || 0) >= customAmount ? 'Saldo Suficiente' : 'Saldo Insuficiente' }}
              </span>
            </div>

            <!-- Order Summary -->
            <div class="checkout-summary-box">
              <h5 class="summary-box-title">Resumo da Reserva via Carteira</h5>
              <div class="summary-line">
                <span>Leilão:</span>
                <span class="summary-auction-title">{{ auctionTitle }}</span>
              </div>
              <div class="summary-line">
                <span>Garantia Reembolsável:</span>
                <span style="font-weight: 700; color: #10b981;">{{ formatCurrency(customAmount) }}</span>
              </div>
              <div v-if="proposedBidAmount" class="summary-line" style="background: rgba(59, 130, 246, 0.08); padding: 6px 10px; border-radius: 8px; margin: 6px 0;">
                <span style="color: #1e40af; font-weight: 600;">Lance a Ativar:</span>
                <span style="font-weight: 700; color: #1e40af;">{{ formatCurrency(proposedBidAmount) }}</span>
              </div>
              <div class="summary-line total-line">
                <strong>Saldo Restante após Reserva</strong>
                <strong :style="{ color: (userWallet?.availableBalance || 0) >= customAmount ? '#10b981' : '#ef4444' }">
                  {{ formatCurrency(Math.max(0, (userWallet?.availableBalance || 0) - customAmount)) }}
                </strong>
              </div>
            </div>

            <div v-if="(userWallet?.availableBalance || 0) >= customAmount">
              <p class="banking-security-note">
                <Zap :size="14" style="vertical-align:-2px" /> <strong>1-Clique Sem Custos Adicionais:</strong> O montante será reservado do seu saldo e libertado de volta para a sua carteira assim que o leilão terminar.
              </p>

              <button 
                type="button" 
                @click="handlePayWithWallet" 
                class="btn btn-vibrant-pay wallet-btn-style"
                :disabled="loading"
              >
                <span v-if="loading" class="spinner-inline"></span>
                <span>{{ loading ? 'A reservar garantia...' : (proposedBidAmount ? 'Pagar com Carteira & Ativar Lance' : 'Confirmar Reserva com Saldo da Carteira') }}</span>
              </button>
            </div>

            <div v-else class="wallet-insufficient-alert">
              <span class="alert-icon"><TriangleAlert :size="22" /></span>
              <div>
                <strong style="color: #991b1b; display: block; margin-bottom: 2px;">Saldo Insuficiente</strong>
                <p style="margin: 0; color: #7f1d1d; font-size: 0.8rem; line-height: 1.35;">
                  O seu saldo de {{ formatCurrency(userWallet?.availableBalance || 0) }} é inferior ao valor da garantia ({{ formatCurrency(customAmount) }}).
                  Por favor, escolha <strong>M-Pesa</strong> ou <strong>eMola</strong> acima para pagar diretamente pelo telemóvel.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- STEP 2: Waiting for Mobile Phone USSD Push PIN Entry -->
        <div v-else-if="step === 'ussd'" class="mpesa-step-content ussd-step">
          <div class="waiting-phone-card">
            <div class="phone-pulse-icon">
              <span class="pulse-ring"></span>
              <span class="phone-emoji"><Smartphone :size="34" :stroke-width="1.75" /></span>
            </div>
            
            <h4 class="waiting-title">Aguardando Confirmação no Telemóvel</h4>
            
            <div class="waiting-info-box">
              <p class="waiting-msg">
                Foi enviada uma notificação M-Pesa para o número <strong>+258 {{ phoneNumber }}</strong>.
              </p>
              <div class="waiting-highlight-row">
                <span>Valor a Pagar:</span>
                <strong class="highlight-val">{{ formatCurrency(customAmount) }}</strong>
              </div>
              <div class="waiting-highlight-row">
                <span>Referência:</span>
                <span class="ref-badge">{{ paymentData?.reference }}</span>
              </div>
            </div>

            <div class="instructions-steps-box">
              <p class="instruction-lead"><strong>Como concluir o pagamento:</strong></p>
              <ol class="instructions-list">
                <li>Olhe para o ecrã do seu telemóvel Vodacom.</li>
                <li>Insira o seu <strong>PIN M-Pesa de 4 dígitos</strong> no telemóvel.</li>
                <li>Pressione <strong>Enviar / OK</strong> no telemóvel.</li>
              </ol>
            </div>

            <div class="waiting-status-bar">
              <span class="spinner-small"></span>
              <span>A aguardar autorização da Vodacom M-Pesa...</span>
            </div>

            <div class="ussd-actions" style="margin-top: 1.25rem;">
              <button type="button" @click="cancelPayment" class="btn-ussd-cancel" :disabled="loading">
                Voltar
              </button>
              <button type="button" @click="checkPaymentStatusOnce" class="btn-vibrant-pay" style="flex: 1; padding: 0.75rem;" :disabled="loading">
                <span v-if="loading" class="spinner-inline"></span>
                <span>{{ loading ? 'A verificar...' : 'Verificar Estado' }}</span>
              </button>
              <button
                v-if="paymentConfig.simulationAllowed"
                type="button"
                @click="handleSimulatedSuccess"
                class="btn-ussd-cancel"
                style="border-color: #10b981; color: #059669;"
                :disabled="loading"
              >
                Simular (Sandbox)
              </button>
            </div>

            <p class="banking-security-footer">
              <Lock :size="14" style="vertical-align:-2px" /> <strong>Segurança Garantida:</strong> A Prime Auction nunca solicita o seu PIN M-Pesa no site. Digite-o apenas no seu telemóvel.
            </p>
          </div>
        </div>

        <!-- STEP 3: Success Receipt -->
        <div v-else-if="step === 'success'" class="mpesa-step-content success-step">
          <div class="receipt-success-icon">
            <span class="check-core"><Check :size="26" :stroke-width="3" color="#fff" /></span>
          </div>
          <h3 class="success-title">Pagamento Concluído!</h3>
          <p class="success-sub">A sua transação M-Pesa foi processada com sucesso.</p>

          <div class="mpesa-receipt-ticket">
            <div class="receipt-header">
              <div class="receipt-partner-logos-wrap">
                <img src="/logo prime.png" alt="Prime Auction" class="cert-prime-logo" />
                <div class="cert-partner-logos-row">
                  <img src="/mpesa-logo.png" alt="M-Pesa" class="cert-partner-mini-img" title="Vodacom M-Pesa" />
                  <img src="/emola-logo.png" alt="eMola" class="cert-partner-mini-img" title="Movitel eMola" />
                  <img src="/visa-logo.png" alt="Visa" class="cert-partner-mini-img" title="Visa Secure" />
                </div>
              </div>
              <span class="ticket-status-badge"><BadgeCheck :size="13" style="vertical-align:-2px" /> CERTIFICADO AUTENTICADO</span>
            </div>
            <div class="receipt-body">
              <div class="receipt-item">
                <span class="item-lbl">Transação ID:</span>
                <strong class="item-val code-val">{{ receiptData?.mpesaTransactionId || receiptData?.receiptNumber }}</strong>
              </div>
              <div class="receipt-item">
                <span class="item-lbl">Referência:</span>
                <span class="item-val">{{ receiptData?.reference }}</span>
              </div>
              <div class="receipt-item">
                <span class="item-lbl">Método:</span>
                <span class="item-val">{{ receiptData?.paymentMethod || 'M-Pesa (Vodacom)' }}</span>
              </div>
              <div class="receipt-item">
                <span class="item-lbl">Valor da Garantia:</span>
                <strong class="item-val highlight-val">{{ formatCurrency(receiptData?.amount) }}</strong>
              </div>
              <div class="receipt-item">
                <span class="item-lbl">Natureza da Taxa:</span>
                <span class="item-val" style="color: #059669; font-weight: 700;">Garantia Reembolsável <CheckCircle2 :size="13" style="vertical-align:-2px" /></span>
              </div>
              <div class="receipt-item">
                <span class="item-lbl">Reembolso / Carteira:</span>
                <span class="item-val" style="font-size: 0.75rem; color: #1e40af;">Disponível na sua carteira após encerramento do leilão</span>
              </div>
              <div class="receipt-item">
                <span class="item-lbl">Data & Hora:</span>
                <span class="item-val">{{ formatDate(receiptData?.date) }}</span>
              </div>
            </div>
            <div class="receipt-footer">
              <div class="cert-partners-badge-list">
                <span class="cert-partners-title">Parceiros de Liquidação & Apoio:</span>
                <div class="cert-pills-row">
                  <span class="cert-partner-pill">Vodacom M-Pesa</span>
                  <span class="cert-partner-pill">Movitel eMola</span>
                  <span class="cert-partner-pill">Visa</span>
                  <span class="cert-partner-pill">BCI</span>
                  <span class="cert-partner-pill">Millennium bim</span>
                  <span class="cert-partner-pill">Standard Bank</span>
                </div>
              </div>
              <p class="cert-legal-footer-text"><Lock :size="13" style="vertical-align:-2px" /> Autenticado digitalmente pela Prime Auction e Rede de Parceiros Financeiros de Moçambique.</p>
            </div>
          </div>

          <div class="receipt-actions">
            <button @click="printReceipt" class="btn btn-outline-print">
              <Printer :size="16" style="vertical-align:-3px" /> Imprimir Recibo
            </button>
            <button @click="closeModal" class="btn btn-mpesa-done">
              Concluir
            </button>
          </div>
        </div>

      </div>
    </div>
  </Transition>
</template>

<script setup>
import { API_URL } from '../services/api';
import { ref, watch, nextTick, onUnmounted } from 'vue';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useToastStore } from '../stores/toastStore';
import { useAuthStore } from '../stores/authStore';
import { X, Wallet, ShieldCheck, ChevronDown, Info, User, CheckCircle2, Clock, Zap, TriangleAlert, Smartphone, Lock, Check, BadgeCheck, Printer } from '@lucide/vue';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  auctionId: { type: String, required: true },
  auctionTitle: { type: String, default: 'Leilão Prime' },
  amount: { type: Number, required: true },
  proposedBidAmount: { type: Number, default: null },
  paymentType: { type: String, default: 'participation_fee' }
});

const emit = defineEmits(['close', 'success']);

const toastStore = useToastStore();
const authStore = useAuthStore();

const step = ref('phone'); // 'phone' | 'ussd' | 'success'
const selectedMethod = ref('mpesa'); // 'mpesa' | 'emola' | 'visa' | 'wallet'
const userWallet = ref({ availableBalance: 0, reservedBalance: 0, totalRefunded: 0 });
const phoneNumber = ref('');
const phoneError = ref('');
const loading = ref(false);
const customAmount = ref(props.amount);
const showGuaranteeDetails = ref(false);

const paymentData = ref(null);
const pinInput = ref('');
const receiptData = ref(null);
const pinInputRef = ref(null);
const paymentConfig = ref({
  provider: 'legacy_v1x_sandbox',
  environment: 'sandbox',
  simulationAllowed: false,
  customerNameQueryEnabled: false,
  reversalsEnabled: false
});
const maskedCustomerName = ref('');
const checkingCustomerName = ref(false);

let pollInterval = null;
let socket = null;

const stopStatusChecking = () => {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

const fetchReceiptData = async (paymentId) => {
  try {
    const apiUrl = API_URL;
    const res = await axios.get(`${apiUrl}/api/payments/receipt/${paymentId}`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    if (res.data && res.data.success) {
      receiptData.value = {
        receiptNumber: res.data.data._id,
        mpesaTransactionId: res.data.data.mpesaTransactionId,
        reference: res.data.data.reference,
        amount: res.data.data.amount,
        phoneNumber: res.data.data.phoneNumber,
        status: 'COMPLETADO',
        auctionTitle: props.auctionTitle,
        userName: authStore.user?.name,
        date: res.data.data.completedAt || res.data.data.updatedAt,
        paymentMethod: 'Vodacom M-Pesa (C2B Direct Push)'
      };
      step.value = 'success';
      stopStatusChecking();
      toastStore.success('Pagamento M-Pesa confirmado com sucesso!');
      emit('success', receiptData.value);
    }
  } catch (err) {
    console.error('Error fetching receipt data:', err);
  }
};

const startStatusChecking = () => {
  stopStatusChecking();
  
  // 1. Socket.io real-time listener
  try {
    const apiUrl = API_URL;
    socket = io(apiUrl);
    const userId = authStore.user?.id || authStore.user?._id;
    if (userId) {
      socket.emit('join_user', userId);
    }
    socket.on('payment_confirmed', async (data) => {
      if (paymentData.value && (data.paymentId === paymentData.value.paymentId || data.reference === paymentData.value.reference)) {
        await fetchReceiptData(data.paymentId);
      }
    });
    socket.on('payment_failed', (data) => {
      if (paymentData.value && (data.paymentId === paymentData.value.paymentId || data.reference === paymentData.value.reference)) {
        stopStatusChecking();
        step.value = 'phone';
        toastStore.add(data.reason || 'Transação cancelada no telemóvel.', 'warning');
      }
    });
  } catch (err) {
    console.error('Socket setup error in MpesaModal:', err);
  }

  // 2. Polling every 3 seconds via active status endpoint
  pollInterval = setInterval(async () => {
    if (step.value !== 'ussd' || !paymentData.value?.paymentId) {
      stopStatusChecking();
      return;
    }
    try {
      const apiUrl = API_URL;
      const res = await axios.get(`${apiUrl}/api/payments/${paymentData.value.paymentId}/status`, {
        headers: { Authorization: `Bearer ${authStore.token}` }
      });
      if (res.data && res.data.success) {
        const pay = res.data.data;
        if (pay.status === 'completed' || pay.internalState === 'COMPLETED') {
          receiptData.value = {
            receiptNumber: pay._id,
            mpesaTransactionId: pay.mpesaTransactionId || pay.providerTransactionId,
            reference: pay.thirdPartyReference || pay.reference,
            amount: pay.amount,
            phoneNumber: pay.phoneNumber,
            status: 'COMPLETADO',
            auctionTitle: props.auctionTitle,
            userName: authStore.user?.name,
            date: pay.completedAt || pay.updatedAt,
            paymentMethod: pay.paymentMethod || 'Vodacom M-Pesa'
          };
          step.value = 'success';
          stopStatusChecking();
          toastStore.success('Pagamento M-Pesa confirmado com sucesso!');
          emit('success', receiptData.value);
        } else if (['failed', 'cancelled', 'expired'].includes(pay.status)) {
          stopStatusChecking();
          step.value = 'phone';
          const reasonMap = {
            cancelled: 'Transação cancelada no telemóvel.',
            expired: 'O pedido M-Pesa expirou sem autorização.',
            failed: pay.providerResponseDesc || 'Transação recusada ou falhada na M-Pesa.'
          };
          toastStore.add(reasonMap[pay.status] || 'Transação não concluída.', 'warning');
        }
      }
    } catch (err) {
      // Ignore polling errors
    }
  }, 3000);
};

watch(() => props.amount, (newVal) => {
  if (newVal) customAmount.value = newVal;
});

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    customAmount.value = props.amount || 0;
    showGuaranteeDetails.value = false;
    step.value = 'phone';
    phoneError.value = '';
    pinInput.value = '';
    paymentData.value = null;
    receiptData.value = null;
    
    // Auto fill user phone if present
    if (authStore.user?.phone) {
      const raw = authStore.user.phone.replace(/\D/g, '');
      if (raw.length >= 9) {
        phoneNumber.value = raw.slice(-9);
      }
    }

    // Fetch user wallet summary & payment gateway capabilities
    maskedCustomerName.value = '';
    fetchPaymentConfig();
    fetchWalletSummary();
  } else {
    stopStatusChecking();
  }
});

onUnmounted(() => {
  stopStatusChecking();
});

const addAmount = (inc) => {
  customAmount.value = (Number(customAmount.value) || 0) + inc;
};

const formatCurrency = (val) => {
  if (!val) return '0,00 MZN';
  return new Intl.NumberFormat('pt-MZ', { minimumFractionDigits: 2 }).format(val) + ' MZN';
};

const formatCurrencyCompact = (val) => {
  if (!val) return '0 MZN';
  if (val >= 1000) {
    return (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + 'k MZN';
  }
  return Number(val).toLocaleString('pt-MZ') + ' MZN';
};

const formatDate = (dateStr) => {
  if (!dateStr) return new Date().toLocaleString('pt-MZ');
  return new Date(dateStr).toLocaleString('pt-MZ');
};

const fetchPaymentConfig = async () => {
  if (!authStore.isAuthenticated) return;
  try {
    const apiUrl = API_URL;
    const res = await axios.get(`${apiUrl}/api/payments/config`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    if (res.data?.success && res.data.data) {
      paymentConfig.value = res.data.data;
    }
  } catch (err) {
    // Keep conservative defaults on error
  }
};

const lookupCustomerName = async () => {
  const cleaned = phoneNumber.value.replace(/\D/g, '');
  if (!/^(84|85)\d{7}$/.test(cleaned)) return;
  checkingCustomerName.value = true;
  maskedCustomerName.value = '';
  try {
    const apiUrl = API_URL;
    const res = await axios.post(`${apiUrl}/api/payments/mpesa/customer-name`, {
      phoneNumber: cleaned
    }, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    if (res.data?.success && res.data.data?.customerName) {
      maskedCustomerName.value = res.data.data.customerName;
    }
  } catch (err) {
    toastStore.add(err.response?.data?.error || 'Não foi possível verificar o titular M-Pesa.', 'warning');
  } finally {
    checkingCustomerName.value = false;
  }
};

const checkPaymentStatusOnce = async () => {
  if (!paymentData.value?.paymentId) return;
  loading.value = true;
  try {
    const apiUrl = API_URL;
    const res = await axios.get(`${apiUrl}/api/payments/${paymentData.value.paymentId}/status`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    if (res.data?.success) {
      const pay = res.data.data;
      if (pay.status === 'completed' || pay.internalState === 'COMPLETED') {
        receiptData.value = {
          receiptNumber: pay._id,
          mpesaTransactionId: pay.mpesaTransactionId || pay.providerTransactionId,
          reference: pay.thirdPartyReference || pay.reference,
          amount: pay.amount,
          phoneNumber: pay.phoneNumber,
          status: 'COMPLETADO',
          auctionTitle: props.auctionTitle,
          userName: authStore.user?.name,
          date: pay.completedAt || pay.updatedAt,
          paymentMethod: pay.paymentMethod || 'Vodacom M-Pesa'
        };
        step.value = 'success';
        stopStatusChecking();
        toastStore.success('Pagamento M-Pesa confirmado com sucesso!');
        emit('success', receiptData.value);
      } else if (['failed', 'cancelled', 'expired'].includes(pay.status)) {
        stopStatusChecking();
        step.value = 'phone';
        toastStore.add(pay.providerResponseDesc || 'O pagamento não foi concluído.', 'warning');
      } else {
        toastStore.info('Pagamento ainda pendente. Por favor confirme o PIN no seu telemóvel.');
      }
    }
  } catch (err) {
    toastStore.add(err.response?.data?.error || 'Erro ao consultar estado do pagamento.', 'error');
  } finally {
    loading.value = false;
  }
};

const fetchWalletSummary = async () => {
  if (!authStore.isAuthenticated) return;
  try {
    const apiUrl = API_URL;
    const res = await axios.get(`${apiUrl}/api/wallet/summary`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    if (res.data?.success) {
      userWallet.value = res.data.data;
      // If user has enough available balance, prioritize wallet payment!
      if (res.data.data.availableBalance >= (props.amount || 0)) {
        selectedMethod.value = 'wallet';
      }
    }
  } catch (err) {
    console.error('Error fetching wallet summary:', err);
  }
};

const handlePayWithWallet = async () => {
  loading.value = true;
  try {
    const apiUrl = API_URL;
    const res = await axios.post(`${apiUrl}/api/wallet/pay-fee`, {
      auctionId: props.auctionId
    }, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });

    if (res.data && res.data.success) {
      receiptData.value = {
        receiptNumber: res.data.data.transaction?._id,
        reference: res.data.data.transaction?.reference,
        amount: res.data.data.transaction?.amount || customAmount.value,
        phoneNumber: authStore.user?.phone || 'Carteira Digital Prime',
        status: 'CONCLUÍDO (VALOR RESERVADO)',
        isRefundableFee: true,
        auctionTitle: props.auctionTitle,
        userName: authStore.user?.name,
        date: new Date(),
        paymentMethod: 'Carteira Digital Prime Auction'
      };
      step.value = 'success';
      stopStatusChecking();
      toastStore.success('Garantia reservada com sucesso da sua carteira!');
      emit('success', receiptData.value);
    }
  } catch (err) {
    console.error('Error paying fee with wallet:', err);
    toastStore.error(err.response?.data?.message || 'Erro ao processar reserva com a carteira');
  } finally {
    loading.value = false;
  }
};

const handleInitiatePayment = async () => {
  phoneError.value = '';
  const cleaned = phoneNumber.value.replace(/\D/g, '');

  if (selectedMethod.value !== 'mpesa') {
    phoneError.value = 'Este método encontra-se em integração. Por favor seleccione M-Pesa ou Carteira Digital.';
    return;
  }

  if (!/^(84|85)\d{7}$/.test(cleaned)) {
    phoneError.value = 'Número M-Pesa inválido. Insira um número Vodacom (começando por 84 ou 85).';
    return;
  }

  if (!customAmount.value || customAmount.value <= 0) {
    phoneError.value = 'Por favor, insira um valor válido a pagar.';
    return;
  }

  loading.value = true;
  try {
    const apiUrl = API_URL;
    const res = await axios.post(`${apiUrl}/api/payments/mpesa/initiate`, {
      auctionId: props.auctionId,
      amount: customAmount.value,
      phoneNumber: cleaned,
      initialBidAmount: props.proposedBidAmount,
      type: props.paymentType
    }, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });

    if (res.data && res.data.success) {
      paymentData.value = res.data.data;
      step.value = 'ussd';
      toastStore.add('Notificação STK Push enviada para o seu telemóvel!', 'info');
      startStatusChecking();
    }
  } catch (err) {
    console.error('Failed to initiate M-Pesa payment:', err);
    const msg = err.response?.data?.error || 'Erro ao comunicar com o servidor M-Pesa.';
    phoneError.value = msg;
    toastStore.add(msg, 'error');
  } finally {
    loading.value = false;
  }
};

const handleSimulatedSuccess = async () => {
  if (!paymentData.value?.paymentId) return;
  loading.value = true;
  try {
    const apiUrl = API_URL;
    
    // Check if status in DB is already completed from Vodacom Callback
    const checkRes = await axios.get(`${apiUrl}/api/payments/receipt/${paymentData.value.paymentId}`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    
    if (checkRes.data && checkRes.data.success && checkRes.data.data.status === 'completed') {
      receiptData.value = {
        receiptNumber: checkRes.data.data._id,
        mpesaTransactionId: checkRes.data.data.mpesaTransactionId,
        reference: checkRes.data.data.reference,
        amount: checkRes.data.data.amount,
        phoneNumber: checkRes.data.data.phoneNumber,
        status: 'COMPLETADO',
        auctionTitle: props.auctionTitle,
        userName: authStore.user?.name,
        date: checkRes.data.data.completedAt || checkRes.data.data.updatedAt,
        paymentMethod: 'Vodacom M-Pesa (C2B Direct Push)'
      };
      step.value = 'success';
      stopStatusChecking();
      toastStore.success('Pagamento M-Pesa confirmado com sucesso!');
      emit('success', receiptData.value);
      return;
    }

    // Confirm via backend (Sandbox confirmation)
    const res = await axios.post(`${apiUrl}/api/payments/mpesa/confirm`, {
      paymentId: paymentData.value.paymentId,
      pin: '1234'
    }, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });

    if (res.data && res.data.success) {
      receiptData.value = res.data.data.receipt;
      step.value = 'success';
      stopStatusChecking();
      toastStore.add('Pagamento M-Pesa efetuado com sucesso!', 'success');
      emit('success', receiptData.value);
    }
  } catch (err) {
    console.error('Failed to confirm M-Pesa payment:', err);
    const msg = err.response?.data?.error || 'Erro ao processar pagamento M-Pesa.';
    toastStore.add(msg, 'error');
  } finally {
    loading.value = false;
  }
};

const handleConfirmPayment = async () => {
  await handleSimulatedSuccess();
};

const cancelPayment = () => {
  stopStatusChecking();
  step.value = 'phone';
  pinInput.value = '';
  toastStore.add('Operação interrompida. Caso já tenha autorizado no telemóvel, aguarde ou consulte o seu histórico.', 'info');
};

const printReceipt = () => {
  window.print();
};

const closeModal = () => {
  emit('close');
};
</script>

<style scoped>
.mpesa-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.mpesa-modal-card {
  background: #ffffff;
  width: 100%;
  max-width: 420px;
  max-height: 88vh;
  overflow-y: auto;
  border-radius: 20px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
  position: relative;
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.mpesa-close-btn {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.15);
  border: none;
  color: #ffffff;
  font-size: 0.9rem;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.mpesa-close-btn:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* Payment Method Tabs Selector Grid */
.method-selector-section {
  margin-bottom: 1.25rem;
}

.method-section-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.6rem;
  display: block;
}

.method-tabs-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.method-tab-btn {
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.5rem 0.3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 0;
}

.method-tab-btn .method-tab-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #334155;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.wallet-bg {
  background: #f5f3ff !important;
  border-color: #ddd6fe !important;
}

.method-tab-btn:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}

.method-tab-btn.active {
  border-color: #1d4ed8;
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.15);
  background: #eff6ff;
}

.method-badge {
  width: 44px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  padding: 2px 4px;
}

.method-logo-img {
  height: 26px;
  width: 100%;
  object-fit: contain;
}

.visa-bg {
  background: #ffffff;
}

.visa-badge-text {
  font-size: 1.1rem;
}

.method-tab-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: #334155;
}

.input-label-clean {
  font-size: 0.8rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 0.35rem;
  display: block;
}

/* Purchase Summary Box */
.checkout-summary-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.85rem 1rem;
  margin: 1rem 0 0.85rem;
}

.summary-box-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 0.5rem;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.82rem;
  color: #334155;
  padding: 0.2rem 0;
}

.summary-line.total-line {
  border-top: 1px dashed #cbd5e1;
  margin-top: 0.4rem;
  padding-top: 0.5rem;
  font-size: 0.95rem;
}

.total-amount {
  color: #0f172a;
  font-weight: 900;
}

.banking-security-note {
  font-size: 0.72rem;
  color: #64748b;
  text-align: center;
  line-height: 1.4;
  margin-bottom: 1rem;
}

/* Vibrant Action Button inspired by green checkout button */
.btn-vibrant-pay {
  width: 100%;
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  color: #ffffff;
  border: none;
  padding: 0.9rem;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(34, 197, 94, 0.3);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-vibrant-pay:hover {
  background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(34, 197, 94, 0.4);
}

.emola-btn-style {
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
  box-shadow: 0 4px 14px rgba(249, 115, 22, 0.3);
}

.visa-btn-style {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.3);
}

/* Brand Header */
.mpesa-brand-header {
  background: linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%);
  color: white;
  padding: 1rem 1.25rem;
  text-align: center;
  transition: background 0.4s ease;
}

.mpesa-brand-header.header-mpesa {
  background: linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%);
}

.mpesa-brand-header.header-emola {
  background: linear-gradient(135deg, #ea580c 0%, #9a3412 100%);
}

.mpesa-brand-header.header-visa {
  background: linear-gradient(135deg, #1d4ed8 0%, #172554 100%);
}

.mpesa-brand-header.header-wallet {
  background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
}

.wallet-header-icon-box {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

/* Card de Transparência Financeira (Requisito 1 - Colapsável) */
.transparency-guarantee-card {
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  border-radius: 12px;
  padding: 0.55rem 0.85rem;
  margin-bottom: 0.95rem;
  box-shadow: 0 1px 4px rgba(16, 185, 129, 0.06);
  transition: all 0.25s ease;
}

.transparency-guarantee-card.is-expanded {
  padding: 0.75rem 0.85rem 0.85rem 0.85rem;
}

.tg-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  gap: 8px;
}

.tg-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tg-badge {
  font-size: 0.75rem;
  font-weight: 800;
  color: #15803d;
  background: #dcfce7;
  padding: 0.18rem 0.55rem;
  border-radius: 99px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.tg-amount-preview {
  font-size: 0.82rem;
  font-weight: 800;
  color: #0f172a;
}

.tg-toggle-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #15803d;
  font-size: 0.72rem;
  font-weight: 700;
  background: rgba(21, 128, 61, 0.08);
  padding: 0.22rem 0.55rem;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.tg-toggle-action:hover {
  background: rgba(21, 128, 61, 0.16);
}

.tg-chevron {
  font-size: 0.65rem;
  transition: transform 0.25s ease;
  display: inline-block;
}

.tg-chevron.rotated {
  transform: rotate(180deg);
}

.tg-collapsible-content {
  margin-top: 0.65rem;
  padding-top: 0.65rem;
  border-top: 1px dashed #bbf7d0;
}

.tg-body {
  font-size: 0.75rem;
  color: #14532d;
  line-height: 1.45;
  margin-bottom: 0.6rem;
}

.tg-options-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 6px;
  background: #ffffff;
  border: 1px solid #dcfce7;
  border-radius: 10px;
  padding: 0.6rem;
  margin-bottom: 0.5rem;
}

.tg-opt-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.72rem;
  color: #1e293b;
  line-height: 1.35;
}

.tg-opt-item strong {
  color: #0f172a;
}

.tg-opt-item p {
  margin: 1px 0 0 0;
  color: #64748b;
}

.tg-opt-icon {
  font-size: 0.95rem;
  flex-shrink: 0;
}

.tg-footer-note {
  font-size: 0.68rem;
  color: #15803d;
  font-weight: 600;
  line-height: 1.35;
}

/* Accordion Animation */
.expand-fade-enter-active,
.expand-fade-leave-active {
  transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
}

.expand-fade-enter-from,
.expand-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* Wallet Form Styles */
.wallet-form-pane {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.wallet-balance-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 0.75rem 1rem;
}

.wb-icon-col {
  font-size: 1.6rem;
}

.wb-text-col {
  flex: 1;
}

.wb-label {
  display: block;
  font-size: 0.7rem;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
}

.wb-amount {
  font-size: 1.15rem;
  font-weight: 900;
  color: #1e293b;
}

.wb-status-pill {
  font-size: 0.7rem;
  font-weight: 800;
  padding: 0.2rem 0.55rem;
  border-radius: 99px;
}

.wb-status-pill.pill-ok {
  background: #dcfce7;
  color: #15803d;
}

.wb-status-pill.pill-low {
  background: #fee2e2;
  color: #b91c1c;
}

.wallet-btn-style {
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%) !important;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35) !important;
}

.wallet-btn-style:hover {
  background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%) !important;
  box-shadow: 0 6px 18px rgba(99, 102, 241, 0.45) !important;
}

.wallet-insufficient-alert {
  display: flex;
  gap: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  padding: 0.75rem;
  font-size: 0.75rem;
}

.wallet-insufficient-alert .alert-icon {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.checkout-brand-logo-img {
  height: 30px;
  max-width: 140px;
  object-fit: contain;
  border-radius: 6px;
  background: #ffffff;
  padding: 3px 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.mpesa-logo-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 0.35rem;
}

.checkout-brand-logo {
  height: 32px;
  width: auto;
  object-fit: contain;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.mpesa-official-logo {
  height: 38px;
  max-width: 150px;
  object-fit: contain;
  border-radius: 6px;
  background: #ffffff;
  padding: 3px 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.mpesa-ussd-logo {
  width: 36px;
  height: 36px;
  object-fit: contain;
  border-radius: 6px;
  background: #ffffff;
  padding: 2px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

.mpesa-brand-badge {
  font-size: 1.6rem;
  font-weight: 900;
  letter-spacing: -1px;
  color: #ffffff;
  text-transform: lowercase;
  font-family: system-ui, -apple-system, sans-serif;
}

.mpesa-sub-tag {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: 99px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.mpesa-merchant {
  font-size: 0.85rem;
  opacity: 0.92;
}

/* Summary Card */
.mpesa-summary-card {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 0.85rem 1.25rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.88rem;
  margin-bottom: 0.25rem;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-label {
  color: #64748b;
}

.summary-val {
  color: #1e293b;
  font-weight: 600;
  max-width: 220px;
}

.title-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-amount {
  font-size: 1.1rem;
  font-weight: 800;
  color: #e60000;
}

/* Step Content */
.mpesa-step-content {
  padding: 1.5rem;
}

.step-heading {
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 0.25rem;
}

.step-desc {
  font-size: 0.85rem;
  color: #64748b;
  margin-bottom: 1.25rem;
  line-height: 1.4;
}

.phone-input-group {
  display: flex;
  align-items: center;
  border: 2px solid #cbd5e1;
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.2s;
  margin-bottom: 0.5rem;
}

.phone-input-group:focus-within {
  border-color: #e60000;
  box-shadow: 0 0 0 3px rgba(230, 0, 0, 0.12);
}

.country-code {
  background: #f1f5f9;
  padding: 0.85rem 1rem;
  font-weight: 600;
  font-size: 0.95rem;
  color: #334155;
  border-right: 1px solid #cbd5e1;
}

.phone-input {
  flex: 1;
  border: none;
  outline: none;
  padding: 0.85rem 1rem;
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: #0f172a;
}

.input-error-msg {
  color: #dc2626;
  font-size: 0.8rem;
  margin-bottom: 1rem;
}

.btn-mpesa-submit {
  width: 100%;
  background: #e60000;
  color: white;
  border: none;
  padding: 0.95rem;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
  margin-top: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-mpesa-submit:hover:not(:disabled) {
  background: #cc0000;
}

.btn-mpesa-submit:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* Step 2: USSD Phone Mockup (Clean White & Modern Theme) */
.ussd-step {
  background: #ffffff;
}

.mobile-phone-mockup {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.25rem;
  color: #0f172a;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  border: 2px solid #e2e8f0;
  margin-bottom: 1rem;
  position: relative;
}

.phone-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.78rem;
  font-weight: 700;
  color: #475569;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #f1f5f9;
}

.signal {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.ussd-alert-box {
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.5rem 1.25rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
}

.ussd-icon {
  margin-bottom: 0.75rem;
  display: flex;
  justify-content: center;
}

.mpesa-ussd-logo {
  width: 44px;
  height: 44px;
  object-fit: contain;
  border-radius: 10px;
  background: #ffffff;
  padding: 4px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
  border: 1px solid #e2e8f0;
}

.ussd-title {
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 0.6rem;
}

.ussd-prompt {
  font-size: 0.88rem;
  color: #334155;
  line-height: 1.5;
  margin-bottom: 1.25rem;
}

.ussd-prompt strong {
  color: #e60000;
  font-weight: 800;
}

.pin-entry-wrap {
  margin-bottom: 1.25rem;
}

.pin-label {
  display: block;
  font-size: 0.82rem;
  font-weight: 700;
  color: #475569;
  margin-bottom: 0.6rem;
}

.pin-input {
  width: 150px;
  text-align: center;
  font-size: 1.75rem;
  letter-spacing: 14px;
  padding: 0.65rem 0.5rem;
  border-radius: 12px;
  border: 2px solid #e60000;
  outline: none;
  background: #ffffff;
  color: #0f172a;
  font-weight: 800;
  box-shadow: 0 0 0 4px rgba(230, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.pin-input:focus {
  border-color: #e60000;
  box-shadow: 0 0 0 5px rgba(230, 0, 0, 0.15);
}

.pin-input::placeholder {
  color: #cbd5e1;
}

.ussd-actions {
  display: flex;
  gap: 0.75rem;
}

.btn-ussd-cancel {
  flex: 1;
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  color: #475569;
  padding: 0.75rem;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-ussd-cancel:hover:not(:disabled) {
  background: #f1f5f9;
  color: #0f172a;
  border-color: #94a3b8;
}

.btn-ussd-confirm {
  flex: 1;
  background: linear-gradient(135deg, #e60000 0%, #cc0000 100%);
  border: none;
  color: #ffffff;
  padding: 0.75rem;
  border-radius: 12px;
  font-weight: 800;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 14px rgba(230, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-ussd-confirm:hover:not(:disabled) {
  background: linear-gradient(135deg, #cc0000 0%, #b30000 100%);
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(230, 0, 0, 0.35);
}

.btn-ussd-confirm:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

.sandbox-tip {
  font-size: 0.82rem;
  color: #1e40af;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  padding: 0.65rem 0.85rem;
  text-align: center;
  margin-top: 0.75rem;
  line-height: 1.4;
}

/* Step 3: Success Receipt */
.success-step {
  text-align: center;
}

.receipt-success-icon {
  width: 56px;
  height: 56px;
  background: #dcfce7;
  color: #16a34a;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  font-weight: 900;
  margin: 0 auto 0.75rem;
}

.success-title {
  font-size: 1.25rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 0.25rem;
}

.success-sub {
  font-size: 0.85rem;
  color: #64748b;
  margin-bottom: 1.25rem;
}

.mpesa-receipt-ticket {
  background: #ffffff;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  padding: 1.25rem;
  text-align: left;
  margin-bottom: 1.25rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
}

.receipt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 0.75rem;
  margin-bottom: 0.85rem;
}

.receipt-partner-logos-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cert-prime-logo {
  height: 24px;
  width: auto;
  object-fit: contain;
}

.cert-partner-logos-row {
  display: flex;
  align-items: center;
  gap: 5px;
  padding-left: 8px;
  border-left: 1px solid #cbd5e1;
}

.cert-partner-mini-img {
  height: 18px;
  width: auto;
  object-fit: contain;
  border-radius: 3px;
  background: white;
  padding: 1px 3px;
  border: 1px solid #e2e8f0;
}

.ticket-status-badge {
  background: #dcfce7;
  color: #15803d;
  font-size: 0.65rem;
  font-weight: 800;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  letter-spacing: 0.3px;
}

.cert-partners-badge-list {
  margin-bottom: 0.5rem;
  text-align: left;
}

.cert-partners-title {
  font-size: 0.7rem;
  font-weight: 700;
  color: #475569;
  display: block;
  margin-bottom: 0.3rem;
}

.cert-pills-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.cert-partner-pill {
  font-size: 0.65rem;
  font-weight: 700;
  background: #f1f5f9;
  color: #334155;
  padding: 0.15rem 0.45rem;
  border-radius: 4px;
  border: 1px solid #e2e8f0;
}

.cert-legal-footer-text {
  font-size: 0.72rem;
  color: #64748b;
  margin-top: 0.4rem;
  line-height: 1.35;
}

.receipt-body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.85rem;
}

.receipt-item {
  display: flex;
  justify-content: space-between;
}

.item-lbl {
  color: #64748b;
}

.item-val {
  color: #0f172a;
  font-weight: 600;
}

.code-val {
  font-family: monospace;
  color: #e60000;
}

.highlight-val {
  color: #16a34a;
  font-size: 1rem;
}

.receipt-footer {
  border-top: 1px solid #f1f5f9;
  margin-top: 0.85rem;
  padding-top: 0.75rem;
  font-size: 0.75rem;
  color: #94a3b8;
  text-align: center;
}

.receipt-actions {
  display: flex;
  gap: 0.75rem;
}

.btn-outline-print {
  flex: 1;
  background: white;
  border: 1px solid #cbd5e1;
  color: #334155;
  padding: 0.75rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.btn-mpesa-done {
  flex: 1;
  background: #0f172a;
  border: none;
  color: white;
  padding: 0.75rem;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
}

/* Custom amount & quick increments styles */
.summary-amount-edit-wrap {
  margin-top: 0.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.summary-label-bold {
  font-size: 0.8rem;
  font-weight: 700;
  color: #334155;
}

.amount-input-group {
  display: flex;
  align-items: center;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
  background: white;
  transition: border-color 0.2s ease;
}

.amount-input-group:focus-within {
  border-color: #e60000;
}

.amount-currency-tag {
  background: #fee2e2;
  color: #dc2626;
  font-weight: 800;
  font-size: 0.85rem;
  padding: 0.65rem 0.85rem;
  border-right: 1px solid #fecaca;
}

.custom-amount-input {
  flex: 1;
  border: none;
  outline: none;
  padding: 0.65rem 0.85rem;
  font-size: 1.1rem;
  font-weight: 800;
  color: #0f172a;
  background: transparent;
}

.mpesa-quick-increments {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-top: 0.3rem;
}

.quick-inc-label {
  font-size: 0.72rem;
  color: #64748b;
  font-weight: 600;
}

.quick-inc-btns {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.btn-quick-inc {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  color: #1e293b;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.35rem 0.65rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-quick-inc:hover {
  background: #e60000;
  color: white;
  border-color: #e60000;
  transform: translateY(-1px);
}

.mpesa-fade-enter-active,
.mpesa-fade-leave-active {
  transition: opacity 0.3s ease;
}

.mpesa-fade-enter-from,
.mpesa-fade-leave-to {
  opacity: 0;
}

/* ─── Mobile Responsive ─── */
@media (max-width: 480px) {
  .mpesa-modal-overlay {
    padding: 0;
    align-items: flex-end;
  }

  .mpesa-modal-card {
    max-width: 100%;
    max-height: 94vh;
    border-radius: 20px 20px 0 0;
    border: none;
  }

  .method-tabs-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }

  .method-tab-btn {
    padding: 0.5rem 0.3rem;
  }

  .method-tab-label {
    font-size: 0.65rem;
  }

  .method-badge {
    width: 36px;
    height: 30px;
  }

  .method-logo-img {
    height: 22px;
  }

  .phone-input-group {
    font-size: 0.9rem;
  }

  .phone-input {
    font-size: 0.9rem;
  }

  .btn-vibrant-pay {
    font-size: 0.88rem;
    padding: 0.8rem;
  }

  .checkout-summary-box {
    padding: 0.7rem 0.85rem;
  }
}

/* Waiting Phone Card Styles (Compact & Fits Screen Without Scrollbars) */
.waiting-phone-card {
  padding: 0.75rem 0.85rem;
  text-align: center;
}

.phone-pulse-icon {
  position: relative;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.5rem;
  box-shadow: 0 3px 12px rgba(29, 78, 216, 0.12);
}

.phone-emoji {
  font-size: 1.6rem;
  z-index: 2;
}

.pulse-ring {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 2px solid #3b82f6;
  animation: pulse-out 2s infinite ease-out;
  opacity: 0.7;
}

@keyframes pulse-out {
  0% { transform: scale(0.95); opacity: 0.8; }
  100% { transform: scale(1.3); opacity: 0; }
}

.waiting-title {
  font-size: 1.02rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 0.5rem;
}

.waiting-info-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.6rem 0.75rem;
  margin-bottom: 0.6rem;
  text-align: left;
}

.waiting-msg {
  font-size: 0.8rem;
  color: #334155;
  margin-bottom: 0.4rem;
  line-height: 1.4;
}

.waiting-highlight-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  padding: 0.25rem 0;
  border-top: 1px solid #f1f5f9;
}

.ref-badge {
  background: #e0e7ff;
  color: #3730a3;
  font-weight: 700;
  font-size: 0.72rem;
  padding: 0.1rem 0.45rem;
  border-radius: 6px;
}

.instructions-steps-box {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  padding: 0.5rem 0.75rem;
  text-align: left;
  margin-bottom: 0.6rem;
}

.instruction-lead {
  font-size: 0.75rem;
  color: #1e3a8a;
  margin-bottom: 0.25rem;
}

.instructions-list {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 0.75rem;
  color: #1e40af;
  line-height: 1.4;
}

.waiting-status-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.76rem;
  font-weight: 600;
  color: #2563eb;
  padding: 0.25rem;
}

.spinner-small {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(37, 99, 235, 0.2);
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.banking-security-footer {
  font-size: 0.68rem;
  color: #64748b;
  margin-top: 0.6rem;
  line-height: 1.35;
}
</style>
