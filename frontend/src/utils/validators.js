import { localToday } from "./format";
export function validatePatient(form) {
  const errors = {};
  if (!form.first_name.trim()) errors.first_name = "Ad zorunludur.";
  if (!form.last_name.trim()) errors.last_name = "Soyad zorunludur.";
  if (!form.birth_date) errors.birth_date = "Doğum tarihi zorunludur.";
  else if (form.birth_date > localToday())
    errors.birth_date = "Doğum tarihi gelecekte olamaz.";
  if (form.national_id && !/^[0-9]{11}$/.test(form.national_id))
    errors.national_id = "T.C. kimlik numarası 11 rakam olmalıdır.";
  return errors;
}
