import { useState } from "react"
import { KTSVG } from "../../../_metronic/helpers"
import { Loading } from "../../components/Loading/Loading"
import { PromotionItemProps } from "../../helpers/Props"
import { updateNotify, frCustomeErrorNotify } from "@mbs-dev/react-helpers"
import { useCategoriesContext } from "../../context/CategoriesContext"
import { apiUrl } from "../../helpers/Helpers"
import useApiRequest from '@mbs-dev/api-request'

const PromotionItem: React.FC<PromotionItemProps> = ({
  data,
  categorieId,
  fetchData,
  deletePromotionItem,
}) => {
  const [title, setTitle] = useState(data.title)
  const [description, setDescription] = useState<string>(data.description === null ? '' : data.description)
  const [SubCategoryParent, setSubCategoryParent] = useState(data.id)
  const [SubCategory, setSubCategory] = useState(data.id)
  const { categories } = useCategoriesContext()

  const [subId, setSubId] = useState(data.id)
  const [loading, setLoading] = useState(false)
  const body = {
    title: title,
    description: description,
    parent: SubCategoryParent,
  }
  const { apiRequest } = useApiRequest()


  const updateCategorie = async (id: any) => {
    setLoading(true)

    const formData = new FormData()
    formData.append('title', body["title"])
    formData.append('description', body["description"])
    let parentId = body["parent"] === SubCategory ? String(categorieId) : body["parent"]

    formData.append('parent', parentId)

    try {
      const response = await apiRequest({
        route: `${apiUrl}/update-subcategorie/${id}`,
        method: 'POST',
        data: formData,
      })


      if (response.status === 200) {
        setLoading(false)
        fetchData()
        updateNotify('Sous Categorie')
      }

    } catch {
      frCustomeErrorNotify()
    }
  }

  return (
    <tr key={data.key}>
      <td>

        <span className='text-dark  text-primary d-block mb-1 fs-6'>
          { }
        </span>
      </td>
      <td>
        <input
          className='form-control form-control-lg form-control-solid'
          placeholder='Description'
          name="description"
          value={description ? description : ''}
          onChange={(e) => setDescription(e.target.value)}
        />
      </td>
      <td>
        <select
          name='parent'
          className="form-select"
          value={SubCategoryParent}
          onChange={(e) => setSubCategoryParent(e.target.value)}
        >
          {categories.map((categorie: any, index) => {
            return (
              <option key={index} value={categorie.id}>
                {categorie.title}
              </option>
            )
          })}
        </select>
      </td>
      <td>
        <div className="d-flex justify-content-end flex-shrink-0">
          <button
            type={"submit"}
            title="save"
            className="btn btn-icon btn-light-primary btn-sm me-2"
            onClick={() => updateCategorie(subId)}
          >
            {loading ? (
              <Loading />
            ) : (
              <KTSVG
                path="/media/icons/duotune/general/gen005.svg"
                className="svg-icon-3"
              />
            )}
          </button>

          <button onClick={() => deletePromotionItem(subId)} className='btn btn-icon btn-light-danger btn-sm'>
            <i className='bi bi-trash-fill fs-4'></i>
          </button>
        </div>
      </td>
    </tr>
  )
}

export default PromotionItem