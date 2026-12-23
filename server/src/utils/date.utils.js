
export const getLocalDate = (timezone = "Asia/Kolkata") => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const year = parts.find(part => part.type === "year").value;
  const month = parts.find(part => part.type === "month").value;
  const day = parts.find(part => part.type === "day").value;

  return `${year}-${month}-${day}`;
};

export const getYesterdayDate = (date) => {
  const yesterday = new Date(`${date}T00:00:00.000Z`);

  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  return yesterday.toISOString().split("T")[0];
};
