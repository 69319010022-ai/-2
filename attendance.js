// ============================================================
// ฟีเจอร์: เช็คชื่อนักเรียน
// Endpoint: GET / POST / PUT / DELETE  /api/attendance
// หมายเหตุ: ฟอร์มนี้บันทึกผลตรวจเครื่องแต่งกายของวันเดียวกันไปพร้อมกันด้วย
//          (เลยต้องคุยกับทั้ง /api/attendance และ /api/uniform-checks)
//
// uniformRecords, fetchUniform: ส่งมาจาก uniform.js เพื่อให้หน้านี้
// เช็คได้ว่านักเรียนคนนี้วันนี้มีผลตรวจเครื่องแต่งกายอยู่แล้วหรือยัง
// ============================================================
function useAttendance(uniformRecords, fetchUniform) {
  const { ref, reactive, computed } = Vue;

  const attendanceRecords = ref([]);
  const attendanceError = ref('');

  const emptyAttendanceForm = () => ({
    _id: null, student: '', date: todayStr(), status: 'มา',
    uniformPassed: true, uniformNotes: '',
  });
  const attendanceForm = reactive(emptyAttendanceForm());
  const isEditingAttendance = computed(() => !!attendanceForm._id);

  // หาว่านักเรียนคนนี้ในวันนี้ มีผลตรวจเครื่องแต่งกายบันทึกไว้แล้วหรือยัง
  function findUniformRecord(attendance) {
    const studentId = attendance.student ? attendance.student._id : null;
    return uniformRecords.value.find(
      (u) => u.student && u.student._id === studentId && u.date === attendance.date
    );
  }

  async function fetchAttendance() {
    try {
      attendanceRecords.value = await apiRequest('/attendance');
    } catch (err) {
      attendanceError.value = err.message;
    }
  }

  async function submitAttendance() {
    attendanceError.value = '';
    const payload = {
      student: attendanceForm.student,
      date: attendanceForm.date,
      status: attendanceForm.status,
    };
    try {
      // ---- ส่วนที่ 1: บันทึกการเช็คชื่อ ----
      if (isEditingAttendance.value) {
        await apiRequest(`/attendance/${attendanceForm._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/attendance', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      // ---- ส่วนที่ 2: บันทึกผลตรวจเครื่องแต่งกายของวันเดียวกัน ----
      const uniformPayload = {
        student: attendanceForm.student,
        date: attendanceForm.date,
        passed: attendanceForm.uniformPassed,
        notes: attendanceForm.uniformNotes,
      };
      const existingUniform = uniformRecords.value.find(
        (u) => u.student && u.student._id === attendanceForm.student && u.date === attendanceForm.date
      );
      if (existingUniform) {
        await apiRequest(`/uniform-checks/${existingUniform._id}`, {
          method: 'PUT',
          body: JSON.stringify(uniformPayload),
        });
      } else {
        await apiRequest('/uniform-checks', {
          method: 'POST',
          body: JSON.stringify(uniformPayload),
        });
      }

      resetAttendanceForm();
      await fetchAttendance();
      await fetchUniform();
    } catch (err) {
      attendanceError.value = err.message;
    }
  }

  function editAttendance(a) {
    const matchedUniform = findUniformRecord(a);
    Object.assign(attendanceForm, {
      _id: a._id,
      student: a.student ? a.student._id : '',
      date: a.date,
      status: a.status,
      uniformPassed: matchedUniform ? matchedUniform.passed : true,
      uniformNotes: matchedUniform ? (matchedUniform.notes || '') : '',
    });
  }

  function resetAttendanceForm() {
    Object.assign(attendanceForm, emptyAttendanceForm());
  }

  async function removeAttendance(a) {
    if (!confirm('ลบรายการเช็คชื่อ (และผลตรวจเครื่องแต่งกายของวันนี้) ใช่หรือไม่?')) return;
    try {
      await apiRequest(`/attendance/${a._id}`, { method: 'DELETE' });
      const matchedUniform = findUniformRecord(a);
      if (matchedUniform) {
        await apiRequest(`/uniform-checks/${matchedUniform._id}`, { method: 'DELETE' });
      }
      await fetchAttendance();
      await fetchUniform();
    } catch (err) {
      attendanceError.value = err.message;
    }
  }

  return {
    attendanceRecords, attendanceError, attendanceForm, isEditingAttendance,
    fetchAttendance, submitAttendance, editAttendance, resetAttendanceForm, removeAttendance,
    findUniformRecord,
  };
}
