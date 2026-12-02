
export const formatDate = (date: string) => {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
};

export const isAtLeast18 = (dateOfBirth: string) => {
  if (!dateOfBirth) return false;

  const dob = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date();

  if (Number.isNaN(dob.getTime()) || dob > today) return false;

  const cutoffDate = new Date(
    today.getFullYear() - 18,
    today.getMonth(),
    today.getDate(),
  );

  return dob <= cutoffDate;
};