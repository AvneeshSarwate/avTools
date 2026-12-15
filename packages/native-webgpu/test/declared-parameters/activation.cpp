#include "../../native/td/SourceActivation.h"
#include <cassert>
int main(){
 SourceActivation large;
 std::string body(5000000,'x');
 Bundle original(body.c_str());
 assert(Bundle().fingerprint()=="none");
 assert(Bundle("hello").fingerprint()=="a430d84680aabd0b");
 large.observe("test",original,true);large.accepted(large.choose());
 const auto diagnostics=large.identities();
 for(int i=0;i<100;i++){
   large.observe("test",original,true);
   auto next=large.choose();
   assert(!next.restart&&next.version.code.text().data()==original.text().data());
   assert(&next.version.code.fingerprint()==&original.fingerprint());
   assert(large.identities()==diagnostics);
   large.accepted(next);
 }
 large.observe("test","pending",false);
 assert(large.identities()!=diagnostics);
 assert(large.current().version.code.fingerprint()==original.fingerprint());
 large.observe("test",body.c_str(),true);
 assert(large.identities()==diagnostics);
 assert(!large.choose().restart);
 SourceActivation a;a.observe("entry","version 1",true);a.accepted(a.choose());
 a.observe("entry","version 2",false);assert(a.choose().version.code=="version 1");
 a.request(false);assert(a.choose().version.code=="version 1");a.accepted(a.choose());
 a.request(true);auto picked=a.choose();assert(picked.version.code=="version 2");a.pin(picked);
 // Recreated instance observes a newer build; the selected revision stays exact.
 SourceActivation recreated=std::move(a);recreated.observe("entry","version 3",false);
 assert(recreated.choose().version.code=="version 2"&&recreated.choose().restart);
 recreated.accepted(recreated.choose());assert(recreated.choose().version.code=="version 2");
 recreated.request(false);assert(recreated.choose().version.code=="version 2");recreated.accepted(recreated.choose());
 recreated.request(true);auto invalid=recreated.choose();recreated.reject(invalid);assert(recreated.current().version.code=="version 2");
}
