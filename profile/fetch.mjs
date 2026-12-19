import {readFile,mkdir,writeFile} from 'node:fs/promises';
const config=JSON.parse(await readFile(new URL('./config.json',import.meta.url)));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('GITHUB_TOKEN não definido; mantendo os dados existentes.');process.exit(0)}
async function graphql(query,variables){
 const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'Krypcon-profile-cards'},body:JSON.stringify({query,variables})});
 const result=await res.json();
 if(!res.ok||result.errors)throw Error('GitHub API: '+JSON.stringify(result.errors||res.status));
 return result.data;
}
const query=`query($login:String!){user(login:$login){login followers{totalCount} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
const {user}=await graphql(query,{login:config.username});
if(!user)throw Error('Usuário não localizado');
const repoQuery=`query($login:String!,$cursor:String){user(login:$login){repositories(first:100,after:$cursor,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){totalCount pageInfo{hasNextPage endCursor} nodes{name stargazerCount languages(first:100){edges{size node{name color}}}}}}}`;
let cursor=null, repos=0, stars=0; const languages={};
do{
 const {user:{repositories:r}}=await graphql(repoQuery,{login:config.username,cursor});
 repos=r.totalCount;
 for(const repo of r.nodes){stars+=repo.stargazerCount;for(const {size,node} of repo.languages.edges){languages[node.name]??={size:0,color:node.color};languages[node.name].size+=size}}
 cursor=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null;
}while(cursor);
const c=user.contributionsCollection;
const data={sample:false,stats:{commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars,repos,followers:user.followers.totalCount},languages,calendar:c.contributionCalendar};
await mkdir(new URL('./data/',import.meta.url),{recursive:true});await writeFile(new URL('./data/github.json',import.meta.url),JSON.stringify(data,null,2)+'\n');console.log('GitHub data fetched.');
