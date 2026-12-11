/* Ingliz tili matn bazasi (IELTS Writing uchun). Hamma matn original, faqat oddiy ASCII belgilar (QWERTY tugmalarida yoziladi). */

export const EN_WORDS = `time year people way day man thing woman life child world school state family student group country problem hand part place case week company system program question work government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name team minute idea kid body information back parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education
good new first last long great little own other old right big high different small large next early young important few public bad same able
make take come give find think tell become leave feel put bring begin keep hold write stand hear let mean set meet run pay sit speak lie lead read grow lose open walk win teach offer remember love consider appear buy wait serve die send expect build stay fall cut reach kill remain
about after again against also always among because before between both during each every first from into just more most much never only other over please same should since some still such than that their then there these they this those through under until very want well what when where which while with without would yes your`.replace(/\s+/g, ' ').trim().split(' ');

/* Akademik so'zlar (IELTS Writing uchun tez-tez kerak bo'ladiganlar) */
export const AC_WORDS = `analyse approach area assess assume authority available benefit concept consistent constitute context contract create data define derive distribute economy environment establish estimate evidence export factor finance formula function identify income indicate individual interpret involve issue labour legal legislate major method occur percent period policy principle proceed process require research respond role section sector significant similar source specific structure theory vary achieve acquire administration affect appropriate aspect assist category chapter commission community complex compute conclude conduct consequence construct consume credit culture design distinct element equate evaluate feature final focus impact injure institute invest item journal maintain normal obtain participate perceive positive potential previous primary purchase range region regulate relevant reside resource restrict secure seek select site strategy survey text tradition transfer`.replace(/\s+/g, ' ').trim().split(' ');

export const EN_SENT = [
  'Learning to type quickly is a useful skill for every student.',
  'The library opens at nine in the morning and closes at six in the evening.',
  'Many people believe that technology has made our lives easier.',
  'She writes a short report about the weather every week.',
  'It is important to read the question carefully before you start to write.',
  'A healthy diet and regular exercise can improve both body and mind.',
  'The number of visitors increased steadily over the last decade.',
  'Some students prefer to study alone, while others work better in groups.',
  'He checked his answer twice and corrected two small mistakes.',
  'Clear writing is the result of careful thinking and regular practice.',
  'The city council plans to build a new park near the river.',
  'Reading every day helps us to learn new words and ideas.'
];

export const EN_STORIES = [
  'Good typing is not about moving your fingers as fast as possible. It is about rhythm and accuracy. When you keep your hands on the home row and look at the screen, your fingers learn the keyboard map. After a few weeks of short daily practice, you will notice that you type without thinking about the keys.',
  'An exam is easier when you have a clear plan. First, read the task and underline the key words. Next, spend a few minutes on the outline. Then write the answer paragraph by paragraph and leave time at the end to check grammar, spelling and punctuation.'
];

/* ---------- IELTS Writing Task 1: ibora va namunalar ---------- */
export const T1_PHRASES = [
  'The graph illustrates the changes in the number of visitors between 2000 and 2020.',
  'The chart shows the percentage of households that owned a computer in five countries.',
  'The table compares the average spending of three age groups on food, travel and leisure.',
  'The diagram explains how rainwater is collected, filtered and stored for later use.',
  'The two maps show the changes that took place in the town centre over thirty years.',
  'Overall, the figures rose sharply, whereas the other category remained stable.',
  'It is clear that the highest value was recorded in the final year.',
  'There was a significant increase in the number of students from 2010 to 2015.',
  'The proportion of people who used public transport fell dramatically.',
  'Sales peaked at 80 thousand units in July before declining to 45 thousand in December.',
  'By contrast, the figure for exports fluctuated around 20 percent throughout the period.',
  'A slight decrease was followed by a steady recovery in the following months.',
  'Compared with women, men spent considerably more time on paid work.',
  'The remaining 15 percent was divided equally between the other two sources.',
  'At the beginning of the period, coal accounted for nearly half of total energy production.',
  'The first stage of the process involves collecting the raw materials.',
  'After that, the mixture is heated and then left to cool for several hours.',
  'Finally, the finished product is packed and sent to shops across the country.',
  'To the north of the river, a new shopping centre was built in place of the old factory.',
  'The number of cars doubled, reaching a total of two million by the end of the decade.'
];

export const T1_MODELS = [
  'The line graph illustrates how the number of tourists visiting Greenfield changed between 2005 and 2020. Overall, the number of visitors grew considerably, although there were some fluctuations along the way. In 2005, about 200 thousand tourists came to the town. This figure rose steadily to 350 thousand in 2012, before dropping slightly to 320 thousand in 2014. After that, it climbed sharply and reached a peak of 520 thousand in 2020.',
  'The bar chart compares the percentage of adults who studied online in four countries in 2010 and 2020. It is clear that online study became far more popular in every country over the decade. Canada recorded the highest figure in both years, rising from 18 percent to 47 percent. By contrast, Italy showed the smallest change, with an increase of only nine percentage points.',
  'The table gives information about the average weekly spending of families on three items in 2019. In general, housing took the largest share of the budget in all groups, while spending on leisure was the lowest. Families with children spent 210 dollars on housing, compared with 160 dollars for single people. Food costs were broadly similar across the groups.',
  'The pie charts show the main sources of electricity in a European country in 1990 and 2020. The most striking change is the growth of renewable energy, which increased from 5 percent to 38 percent. At the same time, the share of coal fell dramatically from 45 percent to just 12 percent. Gas and nuclear power remained relatively stable.',
  'The diagram shows the process of making paper from recycled materials. Overall, the process has six stages, beginning with the collection of used paper and ending with the delivery of new paper rolls. First, the paper is sorted and cleaned. Then it is mixed with water to form a thick pulp. After that, the pulp is pressed, dried and cut into sheets.'
];

/* ---------- IELTS Writing Task 2: bog'lovchilar va namunalar ---------- */
export const T2_LINKERS = [
  'Firstly, Secondly, Finally, In conclusion, To sum up, Overall.',
  'Moreover, Furthermore, In addition, Besides, What is more.',
  'However, Nevertheless, On the other hand, In contrast, Although, Whereas.',
  'As a result, Consequently, Therefore, Thus, For this reason.',
  'For example, For instance, such as, In particular, Namely.',
  'It is widely believed that, It is often argued that, Some people claim that.',
  'In my opinion, From my point of view, I strongly believe that, I would argue that.',
  'This essay will discuss both views and give my own opinion.'
];

export const T2_THESIS = [
  'In this essay, I will discuss both sides of the argument and explain why I agree with the second view.',
  'Although there are some advantages, I believe that the disadvantages are more serious.',
  'There are several reasons for this trend, and the effects on society are mostly negative.',
  'This essay will examine the causes of the problem and suggest some practical solutions.',
  'While some people think that governments should pay, others argue that individuals must take responsibility.',
  'I completely agree with this statement for two main reasons: the first is economic and the second is social.'
];

export const T2_PARAGRAPHS = [
  { topic: 'Education', text: 'Many people believe that students should learn practical skills at school instead of academic subjects. I partly agree with this view. On the one hand, skills such as communication, budgeting and basic computing are useful in daily life and prepare young people for work. On the other hand, academic subjects teach students how to think critically and solve complex problems. Therefore, a balanced curriculum that combines both types of knowledge is the best approach.' },
  { topic: 'Technology', text: 'Technology has changed the way people communicate, and this has both benefits and drawbacks. Firstly, it allows families and friends to stay in touch across long distances at very low cost. However, many people now spend hours on their phones and have fewer face-to-face conversations. As a result, some individuals feel lonely despite being constantly online. To avoid this problem, people should use technology wisely and set limits on screen time.' },
  { topic: 'Environment', text: 'Environmental damage is one of the most serious problems facing the world today. The main causes are pollution from factories, heavy traffic and the destruction of forests. Governments can reduce these effects by introducing strict laws and investing in renewable energy. At the same time, ordinary citizens can help by recycling, saving water and using public transport. In my opinion, only a joint effort will produce real results.' },
  { topic: 'Health', text: 'In recent years, the number of people who suffer from health problems linked to an inactive lifestyle has risen sharply. One reason is that most jobs now require people to sit at a desk for many hours. Another reason is the popularity of fast food, which is cheap and convenient but rich in sugar and fat. To tackle this issue, schools should provide healthy meals and employers should encourage staff to exercise during the working day.' },
  { topic: 'Work', text: 'Some people prefer to work from home, while others believe that going to an office is more productive. Working at home saves time and money because there is no need to travel, and employees can organise their day more flexibly. Nevertheless, an office provides a better environment for teamwork and makes it easier to separate work from private life. Overall, I think a mixture of both options suits most workers best.' },
  { topic: 'Society', text: 'Crime rates are higher in big cities than in small towns, and there are several explanations for this. Firstly, large cities have more people, and many of them live in poverty without stable jobs. Secondly, it is easier for criminals to stay anonymous in a crowded place. To reduce crime, authorities should create more jobs, improve street lighting and increase the number of police officers in high-risk areas.' }
];

/* Task 1 va Task 2 uchun imtihon savollari (imtihon rejimi uchun) */
export const T1_PROMPTS = [
  { title: 'Line graph: tourists', data: 'Visitors to Greenfield (thousands): 2005: 200 | 2008: 260 | 2012: 350 | 2014: 320 | 2017: 430 | 2020: 520', task: 'The line graph shows the number of tourists who visited the town of Greenfield between 2005 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.' },
  { title: 'Bar chart: online study', data: 'Adults studying online (%), 2010 vs 2020: Canada 18 / 47 | Italy 6 / 15 | Japan 10 / 29 | Brazil 8 / 31', task: 'The bar chart compares the percentage of adults who studied online in four countries in 2010 and 2020. Summarise the information by selecting and reporting the main features.' },
  { title: 'Table: family spending', data: 'Weekly spending (dollars), single / couple / family with children: Housing 160 / 190 / 210 | Food 70 / 110 / 150 | Leisure 55 / 80 / 60', task: 'The table gives information about the average weekly spending of three types of household in 2019. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.' }
];
export const T2_PROMPTS = [
  'Some people think that children should start school at a very early age, while others believe they should begin later. Discuss both views and give your own opinion.',
  'Nowadays many people spend more time on their phones than with family and friends. What are the causes of this trend and what are its effects on society?',
  'In many countries, the number of people who live in cities is growing fast. Do the advantages of this development outweigh the disadvantages?',
  'Some people say that governments should spend money on public transport rather than on building new roads. To what extent do you agree or disagree?'
];
