(function () {
  'use strict';

  // DOM references
  var form = document.getElementById('rsvpForm');
  var familyList = document.getElementById('familyMembers');
  var addMemberBtn = document.getElementById('addMember');
  var sizeField = document.getElementById('sizeField');
  var giftRadios = document.querySelectorAll('input[name="giftType"]');
  var giftDescLabel = document.getElementById('giftDescLabel');
  var giftDesc = document.getElementById('giftDesc');
  var descField = document.getElementById('descField');
  var submitBtn = document.getElementById('submitBtn');
  var submitText = document.getElementById('submitText');
  var submitLoading = document.getElementById('submitLoading');
  var successSection = document.getElementById('successSection');
  var rsvpSection = document.querySelector('.rsvp');
  var heroSection = document.querySelector('.hero');
  var footerEl = document.querySelector('footer');

  // ============================
  // Family Members
  // ============================
  addMemberBtn.addEventListener('click', function () {
    var div = document.createElement('div');
    div.className = 'family-member';

    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Nome completo';
    input.setAttribute('aria-label', 'Nome do membro da familia');

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-remove';
    btn.setAttribute('aria-label', 'Remover membro');
    btn.innerHTML = '&times;';

    btn.addEventListener('click', function () {
      div.style.opacity = '0';
      div.style.transform = 'translateY(-8px)';
      div.style.transition = 'all 0.2s ease';
      setTimeout(function () {
        div.remove();
      }, 200);
    });

    div.appendChild(input);
    div.appendChild(btn);
    familyList.appendChild(div);
    input.focus();
  });

  // ============================
  // Gift Type Selection
  // ============================
  giftRadios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      var value = this.value;

      if (value === 'fraldas') {
        sizeField.hidden = false;
        descField.hidden = false;
        giftDescLabel.textContent = 'Marca ou observacao (opcional)';
        giftDesc.placeholder = 'Ex: Pampers, Huggies...';
        giftDesc.required = false;
      } else if (value === 'higiene') {
        sizeField.hidden = true;
        clearSizes();
        descField.hidden = false;
        giftDescLabel.textContent = 'Descreva o que vai levar *';
        giftDesc.placeholder = 'Ex: sabonete e talco';
        giftDesc.required = true;
      } else if (value === 'pix') {
        sizeField.hidden = true;
        clearSizes();
        descField.hidden = false;
        giftDescLabel.textContent = 'Mensagem (opcional)';
        giftDesc.placeholder = 'Deixe uma mensagem carinhosa...';
        giftDesc.required = false;
      }
    });
  });

  function clearSizes() {
    var sizeRadios = document.querySelectorAll('input[name="diaperSize"]');
    sizeRadios.forEach(function (r) {
      r.checked = false;
    });
  }

  // ============================
  // Form Submission
  // ============================
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Gather values
    var firstName = document.getElementById('firstName').value.trim();
    var lastName = document.getElementById('lastName').value.trim();
    var giftType = document.querySelector('input[name="giftType"]:checked');
    var diaperSize = document.querySelector('input[name="diaperSize"]:checked');
    var description = giftDesc.value.trim();

    // Validation
    if (!firstName || !lastName) {
      showAlert('Por favor, preencha seu nome e sobrenome.');
      return;
    }

    if (!giftType) {
      showAlert('Por favor, selecione uma opcao de presente.');
      return;
    }

    if (giftType.value === 'fraldas' && !diaperSize) {
      showAlert('Por favor, selecione o tamanho da fralda.');
      return;
    }

    if (giftType.value === 'higiene' && !description) {
      showAlert('Por favor, descreva os itens de higiene que vai levar.');
      return;
    }

    // Collect family members
    var members = [];
    var memberInputs = familyList.querySelectorAll('input');
    memberInputs.forEach(function (input) {
      var val = input.value.trim();
      if (val) members.push(val);
    });

    // Build category string
    var category = '';
    if (giftType.value === 'fraldas') {
      category = 'Fraldas (Tamanho ' + diaperSize.value + ')';
    } else if (giftType.value === 'higiene') {
      category = 'Itens de Higiene';
    } else if (giftType.value === 'pix') {
      category = 'Pix';
    }

    // Build payload
    var data = {
      'Nome Completo': firstName + ' ' + lastName,
      'Membros da Familia': members.length > 0 ? members.join(', ') : 'Nenhum',
      'Presente': category,
      'Descricao': description || 'Nao informado',
      '_subject': 'Nova Confirmacao - Cha Revelacao Maya/Miguel',
      '_template': 'table',
      '_captcha': 'false'
    };

    // Disable button and show loading
    submitBtn.disabled = true;
    submitText.hidden = true;
    submitLoading.hidden = false;

    // Send via FormSubmit
    fetch('https://formsubmit.co/ajax/adaptdigitalmkt@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(data)
    })
      .then(function (response) {
        if (response.ok) {
          showSuccess();
        } else {
          throw new Error('Erro no envio');
        }
      })
      .catch(function () {
        showAlert('Ocorreu um erro ao enviar. Por favor, tente novamente.');
        submitBtn.disabled = false;
        submitText.hidden = false;
        submitLoading.hidden = true;
      });
  });

  // ============================
  // Success State
  // ============================
  function showSuccess() {
    heroSection.hidden = true;
    rsvpSection.hidden = true;
    successSection.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ============================
  // Alert (simple, styled)
  // ============================
  function showAlert(message) {
    // Remove existing alert if any
    var existing = document.querySelector('.custom-alert');
    if (existing) existing.remove();

    var overlay = document.createElement('div');
    overlay.className = 'custom-alert';
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:1000;animation:fadeIn 0.2s ease;padding:24px;';

    var box = document.createElement('div');
    box.style.cssText =
      'background:#1a1712;border:1px solid #2a2418;border-radius:8px;padding:28px 32px;max-width:400px;width:100%;text-align:center;';

    var msg = document.createElement('p');
    msg.style.cssText =
      "font-family:'Cormorant Garamond',serif;font-size:1.0625rem;color:#e4d8c4;margin-bottom:20px;line-height:1.5;";
    msg.textContent = message;

    var btn = document.createElement('button');
    btn.style.cssText =
      "font-family:'Cinzel',serif;font-size:0.75rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#0d0b08;background:#c8a84e;border:none;border-radius:6px;padding:10px 28px;cursor:pointer;";
    btn.textContent = 'Entendi';
    btn.addEventListener('click', function () {
      overlay.remove();
    });

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) overlay.remove();
    });

    box.appendChild(msg);
    box.appendChild(btn);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    btn.focus();
  }
})();
