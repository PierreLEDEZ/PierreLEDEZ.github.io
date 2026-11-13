import type { Lang } from '../i18n/types';

/**
 * Professional experience, one block per company. `roles` lists the positions
 * held there, most recent first: a single role is shown directly, several are
 * shown as a progression joined by a line.
 *
 * In a bullet, [text](url) makes a link.
 * `projects` are slugs of this language's project pages; `step` is the id of
 * the matching entry in src/data/timeline.ts (link to the career map).
 */
export interface Role {
  title: string;
  dates: string;
  place: string;
  points: string[];
}
export interface Experience {
  id: string;
  step: string;
  org: string;
  contract: string;
  period: string;
  roles: Role[];
  tech: string[];
  projects: string[];
}

export const experiences: Record<Lang, Experience[]> = {
  fr: [
    {
      id: 'siradel', step: 'siradel', org: 'Siradel', contract: 'CDI', period: 'Fév. 2022 à aujourd’hui',
      roles: [
        {
          title: 'Leader technique développement logiciel', dates: 'Juil. 2025 à aujourd’hui', place: 'Rennes',
          // TODO(Pierre) : trois points proposés en attendant, à réécrire.
          points: [
            'Référent technique des projets de développement : choix d’architecture, revues de code, accompagnement des développeurs.',
            'Cadrage technique des nouveaux projets, du chiffrage à la mise en production.',
            'Développement au quotidien sur les projets de l’équipe.',
          ],
        },
        {
          title: 'Ingénieur développement logiciel', dates: 'Fév. 2022 à juil. 2025', place: 'Saint-Grégoire',
          points: [
            'Télécom : solutions logicielles sur mesure mêlant données SIG et modèles de propagation radio, empiriques et déterministes. Outils de visualisation interactive d’indicateurs techniques (couverture, qualité de service) pour modéliser, évaluer et optimiser les déploiements radio.',
            'Île-de-France Smart Services : développement full stack d’une plateforme de services numériques pour la Région, dont la [gestion des demandes de bourse étudiante](https://ma-bourse-sanitaire-ou-sociale.smartidf.services/). Angular et Tailwind pour l’interface, Java Spring Boot en microservices pour le dépôt, l’instruction et la validation des dossiers, avec des rôles distincts pour étudiants, gestionnaires et administrateurs.',
            'Formateur interne occasionnel en développement web sécurisé.',
            'Cellule Qualité de l’offre : chiffrages techniques, architectures logicielles et mémoires techniques pour les réponses à appels d’offres.',
          ],
        },
      ],
      tech: ['Python', 'Flask', 'Angular', 'Tailwind CSS', 'Java', 'Spring Boot'],
      projects: ['analyse-plu', 'services-geonum', 'gestion-competences', 'dashboard-telecom'],
    },
    {
      id: 'cerv', step: 'cerv', org: 'Centre Européen de Réalité Virtuelle', contract: 'Stage de six mois', period: 'Fév. à juil. 2021',
      roles: [{
        title: 'Ingénieur de recherche', dates: 'Fév. à juil. 2021', place: 'Plouzané',
        points: [
          'Système de reconnaissance et d’analyse d’activités humaines en temps réel, à partir de plusieurs équipements de capture de mouvement, par apprentissage profond.',
          'Méthode d’encodage qui convertit les données de capture de mouvement en images RGB, lisibles par un réseau de neurones convolutif.',
          'Architecture parallèle de plusieurs réseaux AlexNet, avec une nouvelle stratégie de fusion pour obtenir la prédiction finale.',
        ],
      }],
      tech: ['Python', 'Flask'],
      projects: ['reco-activites'],
    },
    {
      id: 'orange', step: 'orange', org: 'Orange', contract: 'Stage de six mois', period: 'Fév. à juil. 2020',
      roles: [{
        title: 'Ingénieur développement logiciel', dates: 'Fév. à juil. 2020', place: 'Lannion',
        points: [
          'Simulateur de partenaires pour Orange Money.',
          'Implémentation dans le simulateur des cas d’utilisation des services de paiement Orange Money.',
          'Pipelines GitLab CI pour automatiser les tests et les déploiements du simulateur sur une plateforme de conteneurs OpenShift.',
        ],
      }],
      tech: ['Python', 'PHP', 'GitLab CI', 'OpenShift'],
      projects: [],
    },
    {
      id: 'imeon', step: 'imeon', org: 'Imeon Energy', contract: 'Stage de six mois', period: 'Fév. à juil. 2019',
      roles: [{
        title: 'Assistant ingénieur', dates: 'Fév. à juil. 2019', place: 'Brest',
        points: [
          'Système de comptabilisation des flux d’énergie entre onduleurs solaires, avec une blockchain.',
          'Protocole de communication pour créer et piloter une centrale électrique virtuelle composée d’onduleurs solaires.',
          'Tableau de bord pour visualiser et contrôler l’état des centrales virtuelles.',
        ],
      }],
      tech: ['Python', 'Flask', 'BigchainDB', 'SQL', 'HTML', 'CSS', 'JavaScript'],
      projects: [],
    },
  ],
  en: [
    {
      id: 'siradel', step: 'siradel', org: 'Siradel', contract: 'Permanent position', period: 'Feb. 2022 to present',
      roles: [
        {
          title: 'Software Development Tech Lead', dates: 'Jul. 2025 to present', place: 'Rennes',
          // TODO(Pierre): three placeholder bullets, to be rewritten.
          points: [
            'Technical lead on development projects: architecture decisions, code reviews, mentoring developers.',
            'Technical scoping of new projects, from estimates to production.',
            'Hands-on development on the team’s projects.',
          ],
        },
        {
          title: 'Software Development Engineer', dates: 'Feb. 2022 to Jul. 2025', place: 'Saint-Grégoire',
          points: [
            'Telecom: custom software combining GIS data with empirical and deterministic radio propagation models. Interactive visualisation tools for technical indicators (coverage, quality of service) to model, assess and optimise radio deployments.',
            'Île-de-France Smart Services: full-stack development of a digital services platform for the Paris Region, including the [student grant application service](https://ma-bourse-sanitaire-ou-sociale.smartidf.services/). Angular and Tailwind for the interface, Java Spring Boot microservices for submitting, reviewing and approving applications, with separate roles for students, case officers and administrators.',
            'Occasional in-house trainer on secure web development.',
            'Bid team: technical estimates, software architectures and technical proposals for tender responses.',
          ],
        },
      ],
      tech: ['Python', 'Flask', 'Angular', 'Tailwind CSS', 'Java', 'Spring Boot'],
      projects: ['plu-analysis', 'geonum-services', 'skills-management', 'telecom-dashboard'],
    },
    {
      id: 'cerv', step: 'cerv', org: 'European Center for Virtual Reality (CERV)', contract: 'Six-month internship', period: 'Feb. to Jul. 2021',
      roles: [{
        title: 'Research Engineer', dates: 'Feb. to Jul. 2021', place: 'Plouzané',
        points: [
          'Real-time human activity recognition and analysis system, fed by several motion-capture devices, based on deep learning.',
          'Encoding method that converts motion-capture data into RGB images a convolutional neural network can read.',
          'Parallel architecture of several AlexNet networks, with a new fusion strategy to produce the final prediction.',
        ],
      }],
      tech: ['Python', 'Flask'],
      projects: ['activity-recognition'],
    },
    {
      id: 'orange', step: 'orange', org: 'Orange', contract: 'Six-month internship', period: 'Feb. to Jul. 2020',
      roles: [{
        title: 'Software Development Engineer', dates: 'Feb. to Jul. 2020', place: 'Lannion',
        points: [
          'Partner simulator for Orange Money.',
          'Implementation of the Orange Money payment service use cases in the simulator.',
          'GitLab CI pipelines to automate testing and deployment of the simulator on an OpenShift container platform.',
        ],
      }],
      tech: ['Python', 'PHP', 'GitLab CI', 'OpenShift'],
      projects: [],
    },
    {
      id: 'imeon', step: 'imeon', org: 'Imeon Energy', contract: 'Six-month internship', period: 'Feb. to Jul. 2019',
      roles: [{
        title: 'Assistant Engineer', dates: 'Feb. to Jul. 2019', place: 'Brest',
        points: [
          'Blockchain-based system accounting for energy flows between solar inverters.',
          'Communication protocol to create and drive a virtual power plant made of solar inverters.',
          'Dashboard to monitor and control the state of the virtual power plants.',
        ],
      }],
      tech: ['Python', 'Flask', 'BigchainDB', 'SQL', 'HTML', 'CSS', 'JavaScript'],
      projects: [],
    },
  ],
};
