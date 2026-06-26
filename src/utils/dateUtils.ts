export const ENGLISH_MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

export const getTodayString = () => {
  const today = new Date();
  const day = today.getDate();
  const monthIndex = today.getMonth(); // 0-based index
  const year = today.getFullYear();
  return `${day} ${ENGLISH_MONTHS[monthIndex]} ${year}`;
};

export const formatInputDate = (dateString: string) => {
  // Converts YYYY-MM-DD (from input type="date") to DD Month YYYY
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  const monthIndex = parseInt(month, 10) - 1;
  return `${parseInt(day, 10)} ${ENGLISH_MONTHS[monthIndex]} ${year}`;
};
