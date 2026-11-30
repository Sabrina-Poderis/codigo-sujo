export type TeamSocial = {
  name: "LinkedIn" | "GitHub";
  url: string;
};

export type TeamMember = {
  id: string;
  name: string;
  title: string;
  profileUrl: string;
  imageUrl: string;
  socials: TeamSocial[];
};

export const teamMembers: TeamMember[] = [
  {
    id: "zabrina",
    name: "Sabrina Poderis",
    title: "Devenvolvedora Full Stack",
    profileUrl: "https://www.linkedin.com/in/sabrina-poderis/",
    imageUrl: "https://avatars.githubusercontent.com/u/54513989?v=4",
    socials: [
      {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/sabrina-poderis/",
      },
      {
        name: "GitHub",
        url: "https://github.com/Sabrina-Poderis",
      },
    ],
  },
  {
    id: "tamir",
    name: "Lucas Tamir",
    title: "Desenvolvedor de Software",
    profileUrl: "https://www.tamirfaria.vercel.app/",
    imageUrl: "https://avatars.githubusercontent.com/u/67196091?v=4",
    socials: [
      {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/lucastamirfaria/",
      },
      {
        name: "GitHub",
        url: "https://github.com/tamirfaria",
      },
    ],
  },
];
