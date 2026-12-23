// The church's details: names, wording, photos, contacts, giving and service times.
// Change the words between the quote marks, save, and refresh the browser.
// Photos go in the images folder. Write only the file name here, for example photo: "pastor.jpg".

const defaults = {
  church: {
    name: "God of Ninth Hour Assembly",
    slogan: "Where Jesus Is Lord",
    established: 1996,
    address: "2, Ifelodun Street, off Adetola, Ijaye, Lagos State, Nigeria",
    intro: "We are a praying church in Ijaye, Lagos. Since 1996 we have gathered to seek God in worship, in His Word and through the night in prayer. Come as you are. There is a place for you here.",
    mission: "To bring people into a living relationship with God through prayer, evangelism, deliverance, healing and the message of salvation.",
    vision: "To see lives transformed by the Spirit of God, and His kingdom advanced in Ijaye, in Lagos and beyond.",
    focus: [
      "Deliverance", "Healing", "Salvation", "Breakthrough", "Success", "Prayer and intercession",
      "Spiritual transformation", "Evangelism", "Building people’s relationship with God",
    ],
    logo: "logo.png",
  },
  home: {
    headline: "Experience God’s Power. Discover His Purpose. Walk in His Grace.",
    heroImage: "",
    firstTimeTitle: "Coming for the first time?",
    firstTimeText: "You are welcome exactly as you are. Sunday Service is the best place to begin. If you would like someone to look out for you, send us a message before you come.",
    congregationImage: "members.png",
    congregationAlt: "Members of God of Ninth Hour Assembly",
  },
  about: {
    history: "God of Ninth Hour Assembly began in 1996 through a gathering of seven evangelists. The ministry started with night vigils, and since its establishment God has continued to demonstrate His power and faithfulness through it.",
    gathering: "Seven evangelists came together in 1996. From that gathering, God of Ninth Hour Assembly was born.",
    vigils: "The ministry started with night vigils. Prayer through the night came first, and it remains part of the church’s life today.",
    today: "The church is committed to prayer, evangelism, spiritual growth, deliverance, healing, salvation, breakthrough and the advancement of God’s kingdom.",
    values: ["Prayer", "Holiness", "Faith", "Evangelism", "Spiritual growth", "Hope"],
    statementOfFaith: "",
  },
  pastor: {
    name: "Reverend Dr. J.P. Faleye Olusegun Dimeji",
    years: 40,
    photo: "pastor.png",
    summary: "For 40 years he has served in ministry, calling people to prayer, to salvation and to a deeper walk with God.",
    biography: "Reverend Dr. J.P. Faleye Olusegun Dimeji is the Senior Pastor of God of Ninth Hour Assembly. He has served in ministry for 40 years.\n\nHe leads a church that began in 1996 with a gathering of seven evangelists and a series of night vigils. Prayer and evangelism are still at the centre of its life.",
    commitment: "His ministry is marked by a commitment to prayer, to evangelism and to the spiritual transformation of the people God brings through the doors.",
    message: "You are welcome to God of Ninth Hour Assembly.\n\nWhether you have worshipped with us for years or are only now thinking about your first visit, this is a house of prayer and you have a place in it. Come with your thanksgiving. Come with your burdens. Come expecting to meet with God.\n\nIf you need someone to pray with you, please reach out to us.",
  },
  contact: {
    whatsapp: "08038089565", // for example "0803 123 4567"
    whatsappMessage: "Good day. I would like to know more about God of Ninth Hour Assembly.",
    facebookName: "Faleye Olusegun",
    facebookUrl: "",
    phone: "08038089565",
    email: "",
    mapQuery: "2 Ifelodun Street, off Adetola, Ijaye, Lagos, Nigeria",
  },
  giving: { enabled: false, bankName: "", accountName: "", accountNumber: "", instructions: "" },
};
const row = (id, title, day, start, end, extra = {}) => ({
  id, title, frequency: day === null ? "monthly" : "weekly", day, recurrence: "", start_time: start,
  end_time: end, location: "", description: "", confirm_note: "", official: false, published: true, ...extra,
});
/**
 * Service times. After the name comes the day (0 is Sunday, 6 is Saturday, null is monthly),
 * then the start and end in 24-hour time. confirm_note shows a note until the detail is certain.
 */
const defaultServices = [
  row("1", "Sunday School", 0, "08:00", "09:00", { official: true }),
  row("2", "Sunday Service", 0, "09:00", "12:00", { official: true }),
  row("3", "Bible Study", 1, "18:00", null),
  row("4", "Prayer Vigil", 2, "00:00", null, {
    confirm_note: "Please check with the church which night this vigil begins.",
  }),
  row("5", "Good Morning Jesus", 2, "06:00", "07:00"),
  row("6", "Midweek Revival", 3, "17:00", null),
  row("7", "Alone With God", 4, "09:00", "10:00", {
    official: true,
    confirm_note: "One church leaflet lists 10:00 AM. Please confirm the time before you travel.",
  }),
  row("8", "Divine Visitation", null, null, null, {
    official: true, recurrence: "Last Wednesday and Thursday of every month",
  }),
  row("9", "General Vigil", null, null, null, { recurrence: "Second and last Friday of the month" }),
  row("10", "Special Programme", null, null, null, {
    recurrence: "First Wednesday, Thursday and Friday of the month",
  }),
  row("11", "Marathon Prayer", null, null, null, {
    recurrence: "One Friday of the month", location: "Oni-Oke Agbara, Ijoko",
    confirm_note: "Please check with the church which Friday it holds.",
  }),
];
