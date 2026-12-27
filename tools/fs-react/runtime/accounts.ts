import {checkPassword,checkUsername} from './src/validation'
import {userStore, publicUser} from './src/store'
// Only synthetic test values. No accounts, authentication or network are involved.
for(const [name,sample] of [['reader_01','example-1234'],['reader_02','other-text5'],['x','short'],['reader_01','duplicate1']]){
 const issues = [...checkUsername(name).problems,...checkPassword(sample).problems]
 if(userStore.findByUsername(name)) issues.push('Username already exists.')
 if(issues.length) console.log(name,issues)
 else console.log(publicUser(userStore.create(name,'synthetic-placeholder')))
}
console.log('People in the in-memory store',userStore.all().map(publicUser))
