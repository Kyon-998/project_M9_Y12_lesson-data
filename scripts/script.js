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
    console.log('3. Дизайнеры, владеющие Figma:');
    outputPerson_skillSpecialization(person, 'figma', 'designer');


    // 4. Найдите первого попавшегося разработчика, который владеет React (можно ввести просто 'frontend').
    console.log(`\n4. Первый попавшийся разработчик, владеющий React:`);
    outputFirstPerson_skillSpecializations(person, 'react', ['frontend', 'backend']);


    // 5. Все ли пользователи старше 18 лет?
    is_adult(person);


    // 6. Найдите backend-разработчиков из Москвы, ищущих работу на полный день. Отсортируйте по возрастанию зарплатных ожиданий.
    console.log('\n6. backend-разработчики из Москвы на полный день с сортировкой по зарплатным ожиданиям:');
    outputPerson_specializationCityEmployment(person, 'backend', 'москва', 'полная');


    // 7. Найдите всех дизайнеров, которые владеют Photoshop и Figma одновременно на уровне не ниже 6 баллов.
    console.log('\n7. Дизайнеры, владеющие Figma6 и Photoshop6:');
    outputPerson_specializationSkillLevelSkillLevel(person, 'designer', 'figma', 6, 'photoshop', 6);


    // 8. Найдите дизайнера с максимальной_Figma, frontend с максимальным_Angular, backend с максимальным_Go.
    console.log('\n');
    outputPerson_specializationBestSkill(person, 'designer', 'figma');
    outputPerson_specializationBestSkill(person, 'frontend', 'angular');
    outputPerson_specializationBestSkill(person, 'backend', 'go');
});


// 2. Функция (вызывается вместе с call), возвращающая в одной строке имя, фамилию и город пользователя, используя this.
function getInfo() {
    const city_obj = cities.find(city => city.id === this.personal.locationId);
    const city_str = city_obj?.name ?? 'Отсутствует [объект_city] или [его свойство name]';

    return `${this.personal.firstName} ${this.personal.lastName}, ${city_str}`;
}


// 3. Поиск среди пользователей всех 'specialization_name' владеющих 'skill_name'.
function outputPerson_skillSpecialization(person, skill_name, specialization_name) {
    const person_found = person.filter(e => {
        const is_specialization = e.personal.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === specialization_name.toLowerCase()).id;
        const has_skill         = e.skills.some(skill => skill.name.toLowerCase() === skill_name.toLowerCase());
        return is_specialization && has_skill;
    });

    person_found.forEach(e => console.log(`   ${getInfo.call(e)}`));
}


// 4. Поиск первого попавшегося 'specialization_name' владеющего 'skill_name'.
//    Не сказано какой именно разработчик (frontend или backend), поэтому добавим возможность ввода массива ['frontend','backend'].
function outputFirstPerson_skillSpecializations(person, skill_name, specializations_name) {
    // Если передана строка, то превращаем её в массив.
    specializations_name     = Array.isArray(specializations_name) ? specializations_name : [specializations_name];

    const personFirst_found = person.find(e => {
        // Находим специализацию (имя и id) текущего person.
        const specialization_obj = specializations.find(specialization => specialization.id === e.personal.specializationId);

        const is_specialization = specializations_name.some(specialization_name => specialization_name.toLowerCase() === specialization_obj.name.toLowerCase());
        const has_skill         = e.skills.some(skill => skill.name.toLowerCase() === skill_name.toLowerCase());
        return is_specialization && has_skill;
    });

    console.log(`   ${getInfo.call(personFirst_found)}`);
}


// 5. Все ли пользователи старше 18 лет?
function is_adult(person) {
    const children = person.filter(e => {
        const current_date_arr = e.personal.birthday.split('.');
        const current_date     = new Date(+current_date_arr[2], +current_date_arr[1] - 1, +current_date_arr[0]);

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
    } else console.log('\n5. Все пользователи старше 18 лет.');
}


// 6. Поиск 'specialization_name' из 'city', ищущих работу на 'employment' (с сортировкой по возрастанию зарплатных ожиданий).
function outputPerson_specializationCityEmployment(person, specialization_name, city_name, employment) {
    const person_found = person.filter(e => {
        const is_specialization = e.personal.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === specialization_name.toLowerCase()).id;
        const is_city           = e.personal.locationId === cities.find(city => city.name.toLowerCase() === city_name.toLowerCase()).id;
        const is_employment     = e.request.find(request => request.name.toLowerCase() === 'тип занятости').value.toLowerCase() === employment.toLowerCase();
        return is_specialization && is_city && is_employment;
    });

    person_found.sort((a, b) => {
        const level_a = a.request.find(request => request.name.toLowerCase() === 'зарплата').value;
        const level_b = b.request.find(request => request.name.toLowerCase() === 'зарплата').value;
        return level_a - level_b;
    });

    person_found.forEach(e => console.log(`   ${getInfo.call(e)}, ${e.request.find(request => request.name.toLowerCase() === 'зарплата').value}`));
}


// 7. Поиск всех 'specialization_name', которые владеют 'skill_name_1' и 'skill_name_2' одновременно на уровне не ниже 'skill_level_1' и 'skill_level_2' баллов.
function outputPerson_specializationSkillLevelSkillLevel(person, specialization_name, skill_name_1, skill_level_1, skill_name_2, skill_level_2) {
    const person_found = person.filter(e => {
        const is_specialization = e.personal.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === specialization_name.toLowerCase()).id;
        let has_skill_1;
        let has_skill_2;

        if (is_specialization) { // Чтобы код внутри не отрабатывал на ненужных specialization_name.
            has_skill_1 = e.skills.find(skill => skill.name.toLowerCase() === skill_name_1);
            if (!has_skill_1 || !(has_skill_1.level >= skill_level_1)) has_skill_1 = false; // Без 'if (!has_skill_1)' при отсутствующем скиле, обращение к level вызывает ошибку (но в данной БД у всех специальностей есть все скилы, поэтому дополнительная проверка нужна: достаточно проверки 'if (is_specialization)').

            has_skill_2 = e.skills.find(skill => skill.name.toLowerCase() === skill_name_2);
            if (!has_skill_2 || !(has_skill_2.level >= skill_level_2)) has_skill_2 = false;
        }

        return is_specialization && has_skill_1 && has_skill_2;
    });

    person_found.forEach(e => console.log(`   ${getInfo.call(e)}`));
}


// 8. Вывод лучшего 'specialization_name' c 'skill_name'.
function outputPerson_specializationBestSkill(person, specialization_name, skill_name) {
    const person_found = person.filter(e => {
        const is_specialization = e.personal.specializationId === specializations.find(specialization => specialization.name.toLowerCase() === specialization_name).id;
        const has_skill         = e.skills.some(skill => skill.name.toLowerCase() === skill_name);
        return is_specialization && has_skill;
    });

    person_found.sort((a, b) => {
        const level_a = a.skills.find(skill => skill.name.toLowerCase() === skill_name).level;
        const level_b = b.skills.find(skill => skill.name.toLowerCase() === skill_name).level;
        return level_b - level_a;
    });

    console.log(`8. Лучший ${specialization_name} с ${skill_name}: ${getInfo.call(person_found[0])}`);
}