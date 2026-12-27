// Little Chicken's details, used across the site.
export const site = {
  name: "Little Chicken",
  owner: "Brian Silke",
  description:
    "Games for iPhone and iPad that are easy to pick up and full of character, made with care by Brian Silke.",
  // The address for questions about the site itself. Each game's support
  // page gives its own.
  contactEmail: "hello@littlechicken.net",
};

const dateFormat = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** A date as Australians write it, such as 27 December 2026. */
export const formatDate = (date: Date) => dateFormat.format(date);
