package notes;

import java.time.OffsetDateTime;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;

@SpringBootApplication
public class Notes {
    public static void main(String[] args) { SpringApplication.run(Notes.class,args); }
}

@RestController
@RequestMapping("/api")
@CrossOrigin(origins="${FRONTEND_ORIGIN:http://localhost:5173}", allowedHeaders={"Content-Type","X-Notebook"})
class NotesApi {
    private final JdbcClient db;
    NotesApi(JdbcClient db) { this.db=db; }

    record Draft(@NotBlank @Size(max=120) String title, @NotNull @Size(max=20000) String body) {}
    record Note(UUID id, String title, String body, OffsetDateTime updated) {}

    @GetMapping("/health")
    String health() { db.sql("select 1").query(Integer.class).single(); return "ok"; }

    @GetMapping("/notes")
    List<Note> list(@RequestHeader("X-Notebook") UUID book) {
        return db.sql("select id,title,body,updated from pocket_notes where notebook=? order by updated desc")
            .param(book).query(Note.class).list();
    }

    @PostMapping("/notes")
    @ResponseStatus(CREATED)
    Note create(@RequestHeader("X-Notebook") UUID book, @Valid @RequestBody Draft draft) {
        return db.sql("insert into pocket_notes(id,notebook,title,body) values(?,?,?,?) returning id,title,body,updated")
            .params(UUID.randomUUID(),book,draft.title().strip(),draft.body()).query(Note.class).single();
    }

    @PutMapping("/notes/{id}")
    Note update(@RequestHeader("X-Notebook") UUID book, @PathVariable UUID id, @Valid @RequestBody Draft draft) {
        return db.sql("update pocket_notes set title=?,body=?,updated=now() where id=? and notebook=? returning id,title,body,updated")
            .params(draft.title().strip(),draft.body(),id,book).query(Note.class).optional()
            .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
    }

    @DeleteMapping("/notes/{id}")
    @ResponseStatus(NO_CONTENT)
    void delete(@RequestHeader("X-Notebook") UUID book, @PathVariable UUID id) {
        if (db.sql("delete from pocket_notes where id=? and notebook=?").params(id,book).update()==0)
            throw new ResponseStatusException(NOT_FOUND);
    }
}
