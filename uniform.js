// ============================================================
// ฟีเจอร์: จัดการการตรวจเครื่องแต่งกาย
// Endpoint: GET / POST / PUT / DELETE  /api/uniform-checks
// ============================================================
function useUniformChecks() {
  const { ref, reactive, computed } = Vue;

  const uniformRecords = ref([]);
  const uniformError = ref('');

  const emptyUniformForm = () => ({
    _id: null, student: '', date: todayStr(),
    shirt: true, pants: true, shoes: true, hair: true, notes: '',
  });
  const uniformForm = reactive(emptyUniformForm());
  const isEditingUniform = computed(() => !!uniformForm._id);

  async function fetchUniform() {
    try {
      uniformRecords.value = await apiRequest('/uniform-checks');
    } catch (err) {
      uniformError.value = err.message;
    }
  }

  async function submitUniform() {
    uniformError.value = '';
    // ผ่านเมื่อทุกรายการถูกต้องหมด
    const passed = uniformForm.shirt && uniformForm.pants && uniformForm.shoes && uniformForm.hair;
    const payload = {
      student: uniformForm.student,
      date: uniformForm.date,
      items: {
        shirt: uniformForm.shirt,
        pants: uniformForm.pants,
        shoes: uniformForm.shoes,
        hair: uniformForm.hair,
      },
      passed,
      notes: uniformForm.notes,
    };
    try {
      if (isEditingUniform.value) {
        await apiRequest(`/uniform-checks/${uniformForm._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/uniform-checks', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetUniformForm();
      await fetchUniform();
    } catch (err) {
      uniformError.value = err.message;
    }
  }

  function editUniform(u) {
    Object.assign(uniformForm, {
      _id: u._id,
      student: u.student ? u.student._id : '',
      date: u.date,
      shirt: u.items?.shirt ?? true,
      pants: u.items?.pants ?? true,
      shoes: u.items?.shoes ?? true,
      hair: u.items?.hair ?? true,
      notes: u.notes || '',
    });
  }

  function resetUniformForm() {
    Object.assign(uniformForm, emptyUniformForm());
  }

  async function removeUniform(u) {
    if (!confirm('ลบรายการตรวจนี้ใช่หรือไม่?')) return;
    try {
      await apiRequest(`/uniform-checks/${u._id}`, { method: 'DELETE' });
      await fetchUniform();
    } catch (err) {
      uniformError.value = err.message;
    }
  }

  return {
    uniformRecords, uniformError, uniformForm, isEditingUniform,
    fetchUniform, submitUniform, editUniform, resetUniformForm, removeUniform,
  };
}