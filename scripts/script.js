'use strict'

let cities          = [];
let person          = [];
let specializations = [];

Promise.all([fetch('cities.json'), fetch('person.json'), fetch('specializations.json')]
).then(async ([citiesResponse, personResponse, specializationsResponse]) => {
    const citiesJson          = await citiesResponse.json();
    const personJson          = await personResponse.json();
    const specializationsJson = await specializationsResponse.json();
    return [citiesJson, personJson, specializationsJson];
}).then(response => {
    cities          = response[0];
    person          = response[1];
    specializations = response[2];

    // 3. Найдите среди пользователей всех дизайнеров, которые владеют Figma.
    const person_figmaDesigners = person.filter(e => {
        const is_designer = e.personal?.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === 'designer').id;
        const has_figma   = e.skills?.some(skill => skill.name.toLowerCase() === 'figma');
        return is_designer && has_figma;
    });
    console.log('3. Дизайнеры, владеющие Figma:');
    person_figmaDesigners.forEach(e => console.log(`   ${getInfo.call(e)}`));


    // 4. Найдите первого попавшегося разработчика, который владеет React.
    const personFirst_hasReact = person.find(e => e.skills?.some(skill => skill.name.toLowerCase() === 'react'));
    console.log(`\n4. Первый попавшийся, владеющий React: ${getInfo.call(personFirst_hasReact)}`);


    // 5. Все ли пользователи старше 18 лет?
    const children = person.filter(e => {
        const current_date_arr = e.personal?.birthday.split('.');
        const current_date     = new Date(+current_date_arr[2], +current_date_arr[1], +current_date_arr[0]);

        // Вычисляем возраст.
        const today = new Date();
        let age     = today.getFullYear() - current_date.getFullYear();
        const month = today.getMonth() - current_date.getMonth();
        if (month < 0 || (month === 0 && today.getDate() < current_date.getDate())) {
            age--; // Если день рождения в этом году ещё не наступил.
        }

        return age < 18;
    });
    if (children.length > 0) {
        console.log('\n5. Не все пользователи старше 18 лет:');
        children.forEach(e => console.log(`   ${getInfo.call(e)}, ${e.personal.birthday}`));
    } else console.log('\n5. Все пользователи старше 18 лет');


    // 6. Найдите backend-разработчиков из Москвы, ищущих работу на полный день. Отсортируйте по возрастанию зарплатных ожиданий.
    const person_backendMoscowFullday = person.filter(e => {
        const is_backend = e.personal?.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === 'backend').id;
        const is_moscow  = e.personal?.locationId === cities.find(city => city.name.toLowerCase() === 'москва').id;
        const is_fullDay = e.request?.find(request_obj => request_obj.name.toLowerCase() === 'тип занятости').value.toLowerCase() === 'полная';
        return is_backend && is_moscow && is_fullDay;
    });
    console.log('\n6. backend-разработчики из Москвы на полный день:');
    person_backendMoscowFullday.forEach(e => console.log(`   ${getInfo.call(e)}`));


    // 7. Найдите всех дизайнеров, которые владеют Photoshop и Figma одновременно на уровне не ниже 6 баллов.
    const person_figma6Photoshop6Designers = person_figmaDesigners.filter(e => {
        const has_figma6     = e.skills?.find(skill => skill.name.toLowerCase() === 'figma').level >= 6;
        const has_photoshop6 = e.skills?.find(skill => skill.name.toLowerCase() === 'photoshop').level >= 6;
        return has_figma6 && has_photoshop6;
    });
    console.log('\n7. Дизайнеры, владеющие Figma6 и Photoshop6:');
    person_figma6Photoshop6Designers.forEach(e => console.log(`   ${getInfo.call(e)}`));


    // 8.1. Найдите дизайнера с максимальной_Figma.
    output_bestSkill(person_figmaDesigners, 'figma', '\n8. Лучший дизайнер с Figma: ');


    // 8.2. Найдите frontend с максимальным_Angular.
    const person_angularFrontend = person.filter(e => {
        const is_frontend = e.personal?.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === 'frontend').id;
        const has_angular = e.skills?.some(skill => skill.name.toLowerCase() === 'angular');
        return is_frontend && has_angular;
    });
    output_bestSkill(person_angularFrontend, 'angular', '   Лучший frontend разработчик с Angular: ');


    // 8.3. Найдите backend с максимальным_Go.
    const person_goBackend = person.filter(e => {
        const is_backend = e.personal?.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === 'backend').id;
        const has_go = e.skills?.some(skill => skill.name.toLowerCase() === 'go');
        return is_backend && has_go;
    });
    output_bestSkill(person_goBackend, 'go', '   Лучший backend разработчик с Go: ');
});



// 2. Функция (вызывается вместе с call), возвращающая в одной строке имя, фамилию и город пользователя, используя this.
function getInfo() {
    const city_obj = cities.find(city => city.id === this.personal?.locationId);
    const city_str = city_obj?.name ?? 'Отсутствует [объект_city] или [его свойство name]';

    return `${this.personal.firstName} ${this.personal.lastName}, ${city_str}`;
}


// 8.0. Для сортировки людей по убыванию skill_name. Выводится первый.
function output_bestSkill(person, skill_name, str_output) {
    person.sort((a, b) => {
        const level_a = a.skills?.find(skill => skill.name.toLowerCase() === skill_name).level;
        const level_b = b.skills?.find(skill => skill.name.toLowerCase() === skill_name).level;
        return level_b - level_a;
    });

    console.log(str_output + getInfo.call(person[0]));
}