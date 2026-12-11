document.addEventListener("DOMContentLoaded", function () {

    /*-PARAMETRES-*/
    const paginationClass = '.dersuj_pagi', /*-La class de la pagination sur la page /latest-*/
        blocSujClass = '.dersuj_suj', /*-La class sur chaque sujet sur la page /latest-*/
        titresujClass = '.dersuj_titre', /*-La class sur les titres des sujets sur la page /latest-*/
        auteurlastpClass = '.dersuj_lastp_auteur', /*-La class sur le nom de l'auteur du dernier post sur la page /latest-*/
        timelastpClass = '.dersuj_lastp_time', /*-La class sur la date du dernier post sur la page /latest-*/
        lastpostClass = '.dersuj_lastp_lien', /*-La class sur les liens des derniers posts sur la page /latest-*/
        sousfoClass = '.block-topics-category', /*-La class sur les liens des sous-forums des sujets sur la page /latest-*/
        idFosHRP = [1, 2, 3, 10], /* Les ids de vos sous-forums HRP */
        maxRPs = 10, /*-Le maximum de sujets affichés pour les rps-*/
        maxHRPs = 10, /*-Le maximum de sujets affichés pour le hrp-*/
        listeRPs = '.liste_rps', /*-La div où insérer la liste des sujets RP-*/
        listeHRPs = '.liste_hrps', /*-La div où insérer la liste des sujets HRP-*/
        /*-FIN DES PARAMETRES-*/
        parser_latest = new DOMParser();

    let latest = [],
        titreSuj = '',
        derpSuj = '',
        lienSuj = '',
        derpSujLien = '',
        foSuj = '',
        elListe,
        ulRPs = document.createElement('UL'),
        ulHRPs = document.createElement('UL'),
        nombRPs = 0,
        nombHRPs = 0;

    /*-On ajoute des classes propre à chaque liste pour le css après-*/
    ulRPs.classList.add('ul_rps');
    ulHRPs.classList.add('ul_hrp');

    /*-Fonction qui va récup la liste des sujets, les trier puis les ajouter aux deux listes-*/
    function fetchLatest(liste_sujs) {

        /*-Pour chaque sujet de la liste donnée-*/
        liste_sujs.forEach((suj) => {

            /*-Créer un élément enfant de liste-*/
            elListe = document.createElement('LI');

            /*-Récupérer les valeurs pour le lien du sujet, le titre du sujet, le dernier posteur et la date du dernier message-*/
            lienSuj = suj.querySelector(lastpostClass + ' a').getAttribute('href');
            titreSuj = suj.querySelector(titresujClass).innerText.replace(/^\s+/g, '');
            derpSuj = suj.querySelector(auteurlastpClass).innerText;
            derpTimeSuj = suj.querySelector(timelastpClass).innerText;

            /*-Créer un élement <a> (un lien), lui donner la class .liste_titre, lui lier le lien du sujet, et mettre le titre du sujet à l'intérieur-*/
            elA = document.createElement('A');
            elA.classList.add('liste_titre');
            elA.setAttribute('href', lienSuj);
            elA.innerHTML = titreSuj;

            /*-Créer un élement <div>, lui donner la class .liste_time, et mettre la date du dernier post à l'intérieur-*/
            elDivTime = document.createElement('DIV');
            elDivTime.classList.add('liste_time');
            elDivTime.innerHTML = derpTimeSuj;

            /*-Créer un élement <div>, lui donner la class .liste_auteur-*/
            elDivAut = document.createElement('DIV');
            elDivAut.classList.add('liste_auteur');

            /*-Créer un élement <strong>, et mettre l'auteur du dernier post à l'intérieur-*/
            elStrongAut = document.createElement('STRONG');
            elStrongAut.innerHTML = derpSuj;

            /*-Si l'auteur du dernier post a un lien sur le pseudo-*/
            if (suj.querySelector(auteurlastpClass).querySelector('a')) {
                /*-Récupérer le lien, les classes de groupe et la couleur dans des variables-*/
                derpSujLien = suj.querySelector(auteurlastpClass).querySelector('a').getAttribute('href');
                derpSujClasses = suj.querySelector(auteurlastpClass).querySelector('a span').classList;
                derpSujCouleur = suj.querySelector(auteurlastpClass).querySelector('a span').getAttribute('style');

                /*-Créer un élément <a> (un lien), lui ajouter chaque class récupérée, lui associer le lien, et la couleur-*/
                elAAut = document.createElement('A');
                derpSujClasses.forEach((derpsujClass) => {
                    elAAut.classList.add(derpsujClass);
                });
                elAAut.setAttribute('href', derpSujLien);
                elAAut.setAttribute('style', derpSujCouleur);

                /*-Ajouter l'élement <strong> avec le nom du posteur dans le lien-*/
                elAAut.append(elStrongAut);

                /*-Enfin, ajouter le lien dans la <div> auteur-*/
                elDivAut.append(elAAut);
            }
            /*-Sinon c'est que le dernier posteur est un invité-*/
            else {
                /*-Donc simplement ajouter l'élément <strong> avec le nom du posteur à la div auteur-*/
                elDivAut.append(elStrongAut);
            }

            /*-Ajouter elA, elDivTime et elDivAut dans elListe-*/
            elListe.append(elA);
            elListe.append(elDivTime);
            elListe.append(elDivAut);

            /*-Récupérer l'id du sous-forum où est posté le sujet-*/
            foSuj = parseInt(suj.querySelector(sousfoClass).getAttribute('href').split('-')[0].slice(2));

            /*-Si l'id du sous-forum est contenu dans la liste des sous-forums HRP-*/
            if (idFosHRP.includes(foSuj)) {
                /*-Ajouter 1 au nombre de sujets HRP-*/
                nombHRPs++;
                /*-Et tant que le nombre de sujets HRP est inférieur ou égal au maximum indiqué-*/
                if (nombHRPs <= maxHRPs) {
                    /*-Ajouter elListe dans la liste des sujets HRPs-*/
                    ulHRPs.append(elListe);
                }
            }
            /*-Sinon c'est que c'est un sujet de RP-*/
            else {
                /*-Ajouter 1 au nombre de sujets RP-*/
                nombRPs++;
                /*-Et tant que le nombre de sujets RP est inférieur ou égal au maximum indiqué-*/
                if (nombRPs <= maxRPs) {
                    /*-Ajouter elListe dans la liste des sujets RPs-*/
                    ulRPs.append(elListe);
                }
            }
        });
    }

    /*-Récupérer la page /latest avec les derniers sujets postés-*/
    fetch('/latest')
        .then(function (response) {
            return response.text();
        })
        .then(function (data) {
            /*-Récupérer le contenu de la page sous forme de HTML-*/
            const doc_latest = parser_latest.parseFromString(data, "text/html");
            /*-Récupérer tous les sujets dans une variable-*/
            latest = doc_latest.querySelectorAll(blocSujClass);

            /*-Exécuter une première fois la fonction fetchLatest sur cette liste de sujets-*/
            fetchLatest(latest);

            /*-Récupérer les urls des pages suivantes de /latest-*/
            const pagesLatest = doc_latest.querySelectorAll(paginationClass + ' > span > a:not(.pag-img)');

            /*-La fonction asynchrone qui récupère chaque autre page-*/
            async function fetchAutresPages() {


                /*-Pour chaque page dans pagesLatest-*/
                for (index = 0; index < pagesLatest.length; index++) {

                    /*-On attend que la page ait été récupérée et que fetchLatest ait été joué-*/
                    await fetch(pagesLatest[index])
                        .then(function (response) {
                            return response.text();
                        })
                        .then(function (data) {
                            /*-Récupérer le contenu de la page sous forme de HTML-*/
                            let docPages = parser_latest.parseFromString(data, "text/html");
                            /*-Récupérer tous les sujets dans une variable-*/
                            let listePage = docPages.querySelectorAll(blocSujClass);

                            /*-Exécuter fetchLatest à nouveau pour attacher les sujets suivants-*/
                            fetchLatest(listePage);
                        });
                }
            }
            /*-S'il y a d'autres pages-*/
            if (pagesLatest != null && pagesLatest.length != 0) {
                /*-Exécuter la fonction fetchAutresPages()-*/
                fetchAutresPages();
            }

            /*-Ajouter les deux listes dans leurs divs respectives-*/
            document.querySelector(listeRPs).append(ulRPs);
            document.querySelector(listeHRPs).append(ulHRPs);
        });
});
