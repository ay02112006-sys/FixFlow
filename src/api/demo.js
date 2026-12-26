const accounts = [
  ["Kavita Mishra", "admin", "admin", "Admin@123"],
  ["Amit Yadav", "amit", "staff", "Staff@123", "Electrical & AV"],
  ["Neha Singh", "neha", "staff", "Staff@123", "Plumbing & civil works"],
  ["Rohit Verma", "rohit", "staff", "Staff@123", "Workshop & network"],
  [
    "Ananya Gupta",
    "ananya",
    "student",
    "Campus@123",
    "Student",
    "Computer Science",
  ],
  [
    "Dev Patel",
    "dev",
    "student",
    "Campus@123",
    "Student",
    "Mechanical Engineering",
  ],
  [
    "Pooja Tiwari",
    "pooja",
    "student",
    "Campus@123",
    "Faculty",
    "Electronics Engineering",
  ],
];
const rooms = [
  ["Main Block", "Second floor", "Room 204"],
  ["Hostel B", "Ground floor", "East washroom"],
  ["Main Block", "First floor", "Lecture Hall 3"],
  ["Computer Block", "First floor", "CS Lab 2"],
  ["Library", "Ground floor", "Reading Hall"],
  ["Workshop", "Ground floor", "Fitting Shop"],
  ["Main Block", "Ground floor", "Seminar Hall"],
  ["Hostel B", "First floor", "Common Room"],
  ["Computer Block", "Ground floor", "Network Lab"],
  ["Library", "First floor", "Periodicals Room"],
  ["Sports Block", "Ground floor", "Changing Room"],
  ["Main Block", "Second floor", "East corridor"],
];
const reports = [
  [
    "Fan above the back row rattles",
    "The fan above the last table shakes on speed three. We have been using the other tables.",
    4,
    "Electrical",
    "High",
    "Resolved",
    1,
    "Tightened the ceiling mount and tested all speeds.",
  ],
  [
    "Drawer jammed on the fitting bench",
    "The left drawer holds the measuring tools. It sticks halfway when we pull it out.",
    5,
    "Furniture",
    "Low",
    "Resolved",
    3,
    "Replaced the bent drawer runner.",
  ],
  [
    "Old reading hall clock is slow",
    "The clock above the periodicals shelf loses ten minutes every morning.",
    9,
    "Other",
    "Low",
    "Rejected",
    3,
    "The library desk has already logged this repair.",
  ],
  [
    "Mic cuts out during seminars",
    "The wired microphone cuts out when the cable moves near the lectern.",
    6,
    "Projector & AV",
    "Medium",
    "Resolved",
    1,
    "Changed the cable and checked audio at the rear seats.",
  ],
  [
    "Water collecting outside the changing room",
    "A puddle returns near the door even when the showers are off.",
    10,
    "Plumbing & Water",
    "Urgent",
    "Resolved",
    2,
    "Cleared the drain and tested the outflow.",
  ],
  [
    "Window latch loose in the reading hall",
    "The window next to the returns desk does not stay shut in the wind.",
    4,
    "Civil & Structure",
    "Low",
    "Assigned",
    2,
  ],
  [
    "WiFi drops near the lab entrance",
    "The first two rows lose the campus network during afternoon practicals.",
    3,
    "Network & WiFi",
    "High",
    "Resolved",
    3,
    "Replaced the access point patch lead and checked all rows.",
  ],
  [
    "Dust under the periodicals shelves",
    "The aisle beside last year's journals needs cleaning before the stock check.",
    9,
    "Cleaning",
    "Low",
    "Resolved",
    2,
    "Cleaned the aisle and the lower shelves.",
  ],
  [
    "Two benches broken in lecture hall 3",
    "The front bench has a loose seat and the back bench has a cracked support.",
    2,
    "Furniture",
    "High",
    "In Progress",
    3,
  ],
  [
    "Notice board needed in the common room",
    "We would like another board for the hostel timetable and duty roster.",
    7,
    "Other",
    "Low",
    "Rejected",
    2,
    "New furniture requests go to the hostel office.",
  ],
  [
    "Network port 12 has no link",
    "The labelled wall port next to system 12 shows no link with two different cables.",
    8,
    "Network & WiFi",
    "Medium",
    "Assigned",
    3,
  ],
  [
    "Corridor light flickers after dusk",
    "The fitting beside the east staircase flickers throughout evening classes.",
    11,
    "Electrical",
    "High",
    "In Progress",
    1,
  ],
  [
    "Socket cover coming away from the wall",
    "The socket beside the workshop entrance has a loose faceplate. The bench is out of use.",
    5,
    "Electrical",
    "Urgent",
    "Pending",
    1,
  ],
  [
    "Tap leaking near Hostel B washroom",
    "The last tap on the east side keeps running even when the handle is closed.",
    1,
    "Plumbing & Water",
    "High",
    "Assigned",
    2,
  ],
  [
    "Projector in room 204 not turning on",
    "The projector has power but the lamp does not start. We tried the wall switch before class.",
    0,
    "Projector & AV",
    "Medium",
    "Pending",
    1,
  ],
];

export const demoLogins = accounts
  .slice(0, 7)
  .map(([, handle, role, password]) => ({
    email: handle + "@fixflow.com",
    role,
    password,
  }));
export function initialData() {
  const users = accounts.map(([name, _id, role, , field, department], i) => ({
    name,
    _id,
    role,
    email: demoLogins[i].email,
    isActive: true,
    department,
    designation: role === "student" ? field : undefined,
    speciality: role === "staff" ? field : undefined,
  }));
  const locations = rooms.map(([building, floor, room], i) => ({
    _id: "room-" + i,
    building,
    floor,
    room,
  }));
  const tickets = reports
    .map(
      (
        [title, description, room, category, priority, status, member, note],
        i,
      ) => {
        const reportedBy = users[4 + (i % 3)],
          worker = users[member],
          createdAt = Date.now() - ((reports.length - i - 1) * 220 + 48) * 36e5;
        const statusHistory = [];
        function add(status, changedBy, note, hours) {
          statusHistory.push({
            status,
            changedBy,
            note,
            date: createdAt + hours * 36e5,
          });
        }
        add("Pending", reportedBy, "Report submitted", 0);
        const assignedTo = ["Pending", "Rejected"].includes(status)
          ? null
          : worker;
        if (assignedTo)
          add("Assigned", users[0], "Assigned to " + worker.name, 1);
        if (["In Progress", "Resolved"].includes(status))
          add("In Progress", worker, "Work started", 2);
        if (status === "Resolved") add(status, worker, note, 4 + i * 2);
        if (status === "Rejected") add(status, users[0], note, 5);
        return {
          _id: "ticket-" + i,
          ticketId: "FF-" + String(i + 1).padStart(4, "0"),
          title,
          description,
          category,
          priority,
          status,
          location: locations[room]._id,
          reportedBy,
          assignedTo,
          createdAt,
          statusHistory,
          images: [],
          proofImages: [],
          resolutionNote: status === "Resolved" ? note : null,
          resolvedAt: status === "Resolved" ? statusHistory.at(-1).date : null,
          rejectReason: status === "Rejected" ? note : null,
        };
      },
    )
    .reverse();
  return { users, locations, tickets };
}
